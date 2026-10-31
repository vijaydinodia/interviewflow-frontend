"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Bot, Sparkles, Brain, Award, CheckCircle2, XCircle, AlertCircle,
  Clock, ArrowRight, RotateCcw, ChevronRight, ChevronDown, Check,
  Zap, BarChart2, BookOpen, Layers, Lightbulb, Target, RefreshCw,
  Mic, MicOff, Send, HelpCircle, ShieldCheck, Trophy, Play, ArrowLeft,
  FileText, ExternalLink, Flame, Compass, MessageSquare
} from "lucide-react";
import { api } from "@/api";
import AIInterviewRoom from "../ai-interview/AIInterviewRoom";
import AIInterviewSetup from "../ai-interview/AIInterviewSetup";

const TECHNOLOGIES = [
  { id: "Node.js", label: "Node.js", icon: "🟢", defaultTopic: "Event Loop" },
  { id: "React", label: "React", icon: "⚛️", defaultTopic: "Virtual DOM & Reconciliation" },
  { id: "JavaScript", label: "JavaScript", icon: "🟨", defaultTopic: "Closures & Scoping" },
  { id: "Full Stack (MERN)", label: "Full Stack (MERN)", icon: "🚀", defaultTopic: "Architecture & Data Flow" },
  { id: "System Design", label: "System Design", icon: "🏗️", defaultTopic: "Distributed Rate Limiter" },
  { id: "MongoDB", label: "MongoDB", icon: "🍃", defaultTopic: "Aggregation & Indexing" },
  { id: "SQL", label: "SQL & Relational DBs", icon: "🗄️", defaultTopic: "ACID & Transactions" },
  { id: "Python", label: "Python & Backend", icon: "🐍", defaultTopic: "AsyncIO & Memory" },
  { id: "Java", label: "Java & Spring Boot", icon: "☕", defaultTopic: "JVM & Concurrency" },
];

const DIFFICULTY_LEVELS = [
  { id: "easy", label: "Easy / Foundational", desc: "Core syntax, common APIs, basic concepts", badge: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" },
  { id: "medium", label: "Medium / Standard", desc: "Internals, async patterns, architecture", badge: "bg-amber-500/10 text-amber-400 border-amber-500/30" },
  { id: "hard", label: "Hard / Advanced", desc: "Deep internals, concurrency, scalability, edge cases", badge: "bg-purple-500/10 text-purple-400 border-purple-500/30" },
];

export default function AIInterviewerTab({ user, isDark = true, onNavigateTab }) {
  // Navigation screen: "SETUP" | "INTERVIEW" | "FEEDBACK" | "HISTORY"
  const [screen, setScreen] = useState("SETUP");
  // Interview Mode: "CV_BASED" (default real-world CV interview) | "CUSTOM_PRACTICE" (topic selector)
  const [interviewMode, setInterviewMode] = useState("CV_BASED");

  // Setup form states
  const [selectedTech, setSelectedTech] = useState("Node.js");
  const [selectedTopic, setSelectedTopic] = useState("Event Loop");
  const [selectedDifficulty, setSelectedDifficulty] = useState("medium");
  const [totalQuestions, setTotalQuestions] = useState(5);
  const [startLoading, setStartLoading] = useState(false);

  // Active interview states
  const [sessionData, setSessionData] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [candidateAnswer, setCandidateAnswer] = useState("");
  const [interviewViewMode, setInterviewViewMode] = useState("ROOM"); // "ROOM" | "CLASSIC"
  const [evaluating, setEvaluating] = useState(false);
  const [lastEvaluation, setLastEvaluation] = useState(null);
  const [isFollowUpMode, setIsFollowUpMode] = useState(false);
  const [advancing, setAdvancing] = useState(false);
  const [historyList, setHistoryList] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Completed feedback report state
  const [feedbackReport, setFeedbackReport] = useState(null);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [expandedQuestionIdx, setExpandedQuestionIdx] = useState(0);

  // Voice recording / Speech-to-text state
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  // Local question timer
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const timerRef = useRef(null);

  // Notification toast
  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3800);
  }, []);

  // Fetch interview history on mount
  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      setHistoryLoading(true);
      const res = await api.get("/ai-interview/history");
      if (res.data?.success && Array.isArray(res.data.data)) {
        setHistoryList(res.data.data);
      }
    } catch {
      // Ignored if user has no history yet
    } finally {
      setHistoryLoading(false);
    }
  };

  // Timer effect during active interview
  useEffect(() => {
    if (screen === "INTERVIEW" && !lastEvaluation && !evaluating) {
      timerRef.current = setInterval(() => {
        setSecondsElapsed((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [screen, lastEvaluation, evaluating]);

  // Voice Speech-to-text handler
  const toggleSpeechRecognition = () => {
    if (typeof window === "undefined") return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showToast("error", "Speech recognition is not supported in this browser. Please use Chrome/Edge or type your answer.");
      return;
    }

    if (isListening) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setCandidateAnswer((prev) => (prev ? `${prev.trim()} ${transcript.trim()}` : transcript));
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  // Start interview handler
  const handleStartInterview = async () => {
    try {
      setStartLoading(true);
      const res = await api.post("/ai-interview/start", {
        technology: selectedTech,
        topic: selectedTopic,
        difficulty: selectedDifficulty,
        totalQuestions: parseInt(totalQuestions, 10) || 5,
        interviewType: "technical",
      });

      const data = res.data?.data;
      if (res.data?.success && data) {
        setSessionData(data);
        setCurrentQuestion(data.question);
        setCandidateAnswer("");
        setLastEvaluation(null);
        setIsFollowUpMode(false);
        setSecondsElapsed(0);
        setScreen("INTERVIEW");
        showToast("success", `AI Interview initiated! Topic: ${data.question?.topic || selectedTopic}`);
      } else {
        showToast("error", res.data?.message || "Failed to start AI interview.");
      }
    } catch (err) {
      showToast("error", err.response?.data?.message || err.message || "Failed to start interview.");
    } finally {
      setStartLoading(false);
    }
  };

  // Submit answer for evaluation
  const handleSubmitAnswer = async () => {
    if (!candidateAnswer || candidateAnswer.trim().length < 10) {
      showToast("error", "Please provide a more detailed technical explanation before submitting (at least 1-2 sentences).");
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }

    try {
      setEvaluating(true);
      const res = await api.post(`/ai-interview/${sessionData.interviewId}/answer`, {
        questionId: currentQuestion?.id,
        candidateAnswer: candidateAnswer.trim(),
      });

      const evalData = res.data?.data;
      if (res.data?.success && evalData?.evaluation) {
        setLastEvaluation(evalData.evaluation);
        if (evalData.sessionState) {
          setSessionData((prev) => ({
            ...prev,
            ...evalData.sessionState,
          }));
        }
        showToast("success", `Answer evaluated! Score: ${evalData.evaluation.score}%`);
      } else {
        showToast("error", res.data?.message || "Evaluation was unsuccessful. Please retry.");
      }
    } catch (err) {
      if (err.response?.data?.code === "AI_SERVICE_UNAVAILABLE") {
        showToast("error", "SambaNova AI evaluation service is temporarily unavailable. Your answer is safely saved; please retry.");
      } else {
        showToast("error", err.response?.data?.message || "Error submitting answer.");
      }
    } finally {
      setEvaluating(false);
    }
  };

  // Advance to next question or answer follow-up
  const handleNextQuestion = async (followUp = false) => {
    try {
      setAdvancing(true);
      const res = await api.post(`/ai-interview/${sessionData.interviewId}/next-question`, {
        followUpRequested: followUp,
      });

      const nextData = res.data?.data;
      if (nextData?.isCompleted) {
        // All questions finished -> automatically complete and compile report
        await handleCompleteInterview();
      } else if (nextData?.question) {
        setCurrentQuestion(nextData.question);
        setCandidateAnswer("");
        setLastEvaluation(null);
        setIsFollowUpMode(!!nextData.isFollowUp);
        setSecondsElapsed(0);
        if (nextData.currentQuestionNumber) {
          setSessionData((prev) => ({
            ...prev,
            currentQuestionNumber: nextData.currentQuestionNumber,
            currentDifficulty: nextData.currentDifficulty || prev.currentDifficulty,
          }));
        }
      }
    } catch (err) {
      showToast("error", err.response?.data?.message || "Failed to advance to next question.");
    } finally {
      setAdvancing(false);
    }
  };

  // Complete interview and compile feedback
  const handleCompleteInterview = async (interviewIdToComplete = null) => {
    const id = interviewIdToComplete || sessionData?.interviewId;
    if (!id) return;

    try {
      setFeedbackLoading(true);
      const res = await api.post(`/ai-interview/${id}/complete`);
      const data = res.data?.data;
      if (res.data?.success && (data?.feedbackReport || data)) {
        setFeedbackReport(data.feedbackReport || data);
        setScreen("FEEDBACK");
        loadHistory();
      } else {
        showToast("error", res.data?.message || "Failed to compile feedback report.");
      }
    } catch (err) {
      showToast("error", err.response?.data?.message || "Failed to generate report.");
    } finally {
      setFeedbackLoading(false);
    }
  };

  // View report for past session
  const handleViewPastReport = async (interviewId) => {
    try {
      setFeedbackLoading(true);
      const res = await api.get(`/ai-interview/${interviewId}/feedback`);
      if (res.data?.success && res.data.feedbackReport) {
        setFeedbackReport(res.data.feedbackReport);
        setScreen("FEEDBACK");
      } else {
        showToast("error", "Feedback report not available for this session.");
      }
    } catch (err) {
      showToast("error", err.response?.data?.message || "Failed to load report.");
    } finally {
      setFeedbackLoading(false);
    }
  };

  const formatTimer = (totalSec) => {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-2xl border text-xs font-bold transition-all animate-bounce ${
            toast.type === "success"
              ? "bg-emerald-950/90 border-emerald-500/40 text-emerald-300"
              : "bg-red-950/90 border-red-500/40 text-red-300"
          }`}
        >
          {toast.type === "success" ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════
         SCREEN 1: SETUP & CONFIGURATION
         ════════════════════════════════════════════════════════════════════ */}
      {screen === "SETUP" && (
        <div className="space-y-6">
          {/* Top Mode Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-2 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setInterviewMode("CV_BASED")}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                  interviewMode === "CV_BASED"
                    ? "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 text-white shadow-md shadow-emerald-500/25"
                    : "text-slate-400 hover:text-white hover:bg-slate-800"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Real-World CV Interview (Recommended)
              </button>
              <button
                type="button"
                onClick={() => setInterviewMode("CUSTOM_PRACTICE")}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                  interviewMode === "CUSTOM_PRACTICE"
                    ? "bg-cyan-500/20 border border-cyan-500/40 text-cyan-300"
                    : "text-slate-400 hover:text-white hover:bg-slate-800"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                Custom Tech Practice (Manual)
              </button>
            </div>
            {historyList.length > 0 && (
              <button
                type="button"
                onClick={() => setScreen("HISTORY")}
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-800 flex items-center gap-1.5"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Past Reports ({historyList.length})
              </button>
            )}
          </div>

          {interviewMode === "CV_BASED" ? (
            <AIInterviewSetup
              user={user}
              isDark={isDark}
              onNavigateTab={onNavigateTab}
              onExit={() => setInterviewMode("CV_BASED")}
            />
          ) : (
            <>
              {/* Hero Banner */}
              <div className="relative overflow-hidden p-6 sm:p-8 rounded-3xl border border-cyan-500/30 bg-gradient-to-r from-sky-950/40 via-cyan-950/30 to-[#0B151E] shadow-2xl">
                <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
            <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 text-xs font-black">
                    <Bot className="h-4 w-4 animate-pulse" /> AI Technical Interviewer &amp; Evaluator
                  </div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/80 border border-indigo-500/40 text-slate-200 text-xs font-bold shadow-sm">
                    <img src="/avatars/sarah_jenkins.jpg" alt="Sarah Jenkins" className="w-5 h-5 rounded-full object-cover border border-cyan-400" />
                    <span>Interviewer: <strong className="text-white">Sarah Jenkins</strong></span>
                  </div>
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  Adaptive AI Technical Mock Interview
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Practice high-stakes technical interviews with our adaptive AI powered by <strong className="text-cyan-300">SambaNova Systems</strong>. The interviewer evaluates your concept understanding, identifies missing mechanisms, adapts question difficulty dynamically, and generates an exhaustive Bar Raiser feedback report.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2 text-[11px] font-bold text-slate-400">
                  <span className="flex items-center gap-1 text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Adaptive Questioning
                  </span>
                  <span className="flex items-center gap-1 text-sky-400">
                    <Brain className="h-3.5 w-3.5" /> Concept Diagnosis
                  </span>
                  <span className="flex items-center gap-1 text-purple-400">
                    <Trophy className="h-3.5 w-3.5" /> Bar Raiser Report
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col gap-3 w-full lg:w-auto shrink-0">
                <button
                  onClick={handleStartInterview}
                  disabled={startLoading}
                  className="px-6 py-4 rounded-2xl bg-gradient-to-r from-cyan-500 via-teal-500 to-emerald-500 hover:brightness-110 text-[#0B151E] font-black text-sm shadow-xl shadow-cyan-500/20 flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                >
                  {startLoading ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      <span>Initializing AI Session...</span>
                    </>
                  ) : (
                    <>
                      <span>Start AI Interview Now</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
                {historyList.length > 0 && (
                  <button
                    onClick={() => setScreen("HISTORY")}
                    className="px-4 py-2.5 rounded-xl border border-white/10 hover:border-white/20 bg-white/5 text-slate-300 hover:text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>View Past Interview Reports ({historyList.length})</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Configuration Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Tech Selector */}
            <div className="lg:col-span-2 p-6 rounded-3xl bg-white dark:bg-[#0E1A2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-3">
                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Layers className="h-4 w-4 text-cyan-400" /> 1. Select Technology &amp; Stack
                </h2>
                <span className="text-[10px] uppercase font-bold text-slate-400">Choose focus area</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {TECHNOLOGIES.map((tech) => {
                  const isSelected = selectedTech === tech.id;
                  return (
                    <div
                      key={tech.id}
                      onClick={() => {
                        setSelectedTech(tech.id);
                        setSelectedTopic(tech.defaultTopic);
                      }}
                      className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center gap-3 ${
                        isSelected
                          ? "border-cyan-500 bg-cyan-500/10 shadow-md shadow-cyan-500/10 text-cyan-300"
                          : "border-slate-200 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/20 bg-slate-50 dark:bg-white/5 text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      <span className="text-xl shrink-0">{tech.icon}</span>
                      <div className="min-w-0">
                        <p className="text-xs font-black truncate">{tech.label}</p>
                        <p className="text-[10px] text-slate-400 truncate">Focus: {tech.defaultTopic}</p>
                      </div>
                      {isSelected && <Check className="h-4 w-4 text-cyan-400 ml-auto shrink-0" />}
                    </div>
                  );
                })}
              </div>

              {/* Topic / Subtopic Input */}
              <div className="pt-2 space-y-1.5">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                  <Lightbulb className="h-3.5 w-3.5 text-amber-400" /> Target Topic or Specific Subtopic
                </label>
                <input
                  type="text"
                  value={selectedTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                  placeholder="e.g. Event Loop, Virtual DOM, Microtasks, Distributed Caching"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0B151E] text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* Difficulty & Question Count */}
            <div className="p-6 rounded-3xl bg-white dark:bg-[#0E1A2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-5">
              <div className="border-b border-slate-200 dark:border-white/10 pb-3">
                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Target className="h-4 w-4 text-purple-400" /> 2. Starting Difficulty
                </h2>
                <p className="text-[11px] text-slate-400 mt-0.5">The AI will adaptively scale up or down.</p>
              </div>

              <div className="space-y-2.5">
                {DIFFICULTY_LEVELS.map((lvl) => {
                  const isSelected = selectedDifficulty === lvl.id;
                  return (
                    <div
                      key={lvl.id}
                      onClick={() => setSelectedDifficulty(lvl.id)}
                      className={`p-3 rounded-2xl border cursor-pointer transition-all ${
                        isSelected
                          ? "border-cyan-500 bg-cyan-500/10 text-cyan-300"
                          : "border-slate-200 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/20 bg-slate-50 dark:bg-white/5"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black">{lvl.label}</span>
                        {isSelected && <Check className="h-3.5 w-3.5 text-cyan-400" />}
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5">{lvl.desc}</p>
                    </div>
                  );
                })}
              </div>

              {/* Number of Questions */}
              <div className="pt-2 space-y-2 border-t border-slate-200 dark:border-white/10">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-600 dark:text-slate-400">Number of Questions</span>
                  <span className="text-cyan-400 font-black">{totalQuestions} Questions</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[3, 5, 8].map((n) => (
                    <button
                      key={n}
                      onClick={() => setTotalQuestions(n)}
                      className={`py-2 rounded-xl text-xs font-black border transition-all ${
                        totalQuestions === n
                          ? "border-cyan-500 bg-cyan-500/20 text-cyan-300"
                          : "border-slate-200 dark:border-white/5 text-slate-400 hover:text-white"
                      }`}
                    >
                      {n} Questions
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
          </>
          )}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════
         SCREEN 2: LIVE ADAPTIVE INTERVIEW SESSION (VIRTUAL ROOM OR CLASSIC)
         ════════════════════════════════════════════════════════════════════ */}
      {screen === "INTERVIEW" && sessionData && interviewViewMode === "ROOM" && (
        <div className="w-full">
          <AIInterviewRoom
            initialSession={sessionData}
            user={user}
            isDark={isDark}
            onComplete={(report) => {
              if (report) setFeedbackReport(report);
              setScreen("FEEDBACK");
              loadHistory();
            }}
            onExit={() => {
              setScreen("SETUP");
              loadHistory();
            }}
          />
        </div>
      )}

      {screen === "INTERVIEW" && currentQuestion && interviewViewMode === "CLASSIC" && (
        <div className="space-y-6">
          <div className="flex justify-end px-2">
            <button
              type="button"
              onClick={() => setInterviewViewMode("ROOM")}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1.5 bg-cyan-500/10 border border-cyan-500/30 px-3 py-1.5 rounded-xl transition-all"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Switch to Real-Time Virtual Interview Room (Avatar &amp; Voice)</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          {/* Session Header Bar */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0E1A2C] border border-slate-200 dark:border-white/10 shadow-sm flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full text-xs font-black bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center gap-1.5">
                <Bot className="h-3.5 w-3.5" /> Question {sessionData?.currentQuestionNumber || 1} of {sessionData?.totalQuestions || 5}
              </span>
              <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border ${
                sessionData?.currentDifficulty === "hard"
                  ? "bg-purple-500/10 border-purple-500/30 text-purple-400"
                  : sessionData?.currentDifficulty === "easy"
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                  : "bg-amber-500/10 border-amber-500/30 text-amber-400"
              }`}>
                Difficulty: {sessionData?.currentDifficulty || "medium"}
              </span>
              {isFollowUpMode && (
                <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-rose-500/10 border border-rose-500/30 text-rose-400 animate-pulse">
                  Targeted Follow-up
                </span>
              )}
            </div>

            <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
              <div className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-cyan-400" />
                <span>Timer: <strong className="text-white font-mono">{formatTimer(secondsElapsed)}</strong></span>
              </div>
              <button
                onClick={() => setScreen("SETUP")}
                className="text-xs text-slate-400 hover:text-white underline font-medium"
              >
                Quit Session
              </button>
            </div>
          </div>

          {/* Question Presentation Card */}
          <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-[#0E1A2C] border border-slate-200 dark:border-white/10 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Technology: <strong className="text-cyan-400">{currentQuestion.technology}</strong>
                </span>
                <span className="text-slate-600 dark:text-slate-400">•</span>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Topic: <strong className="text-white">{currentQuestion.topic}</strong>
                </span>
              </div>
              <span className="text-[10px] font-bold text-slate-400 bg-slate-100 dark:bg-white/5 px-2.5 py-1 rounded-md">
                Subtopic: {currentQuestion.subtopic || "Core"}
              </span>
            </div>

            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-snug">
              {currentQuestion.question}
            </h2>

            {/* Expected concepts hints pill preview (shows only keywords, not the answer) */}
            {Array.isArray(currentQuestion.expectedConcepts) && currentQuestion.expectedConcepts.length > 0 && (
              <div className="pt-2 border-t border-slate-100 dark:border-white/5 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                  <Target className="h-3 w-3 text-cyan-400" /> Key Concepts Assessed:
                </span>
                {currentQuestion.expectedConcepts.slice(0, 4).map((c, i) => (
                  <span key={i} className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10">
                    {c}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Candidate Answer Box */}
          <div className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-[#0E1A2C] border border-slate-200 dark:border-white/10 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-cyan-400" /> Your Technical Answer:
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleSpeechRecognition}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    isListening
                      ? "bg-rose-500 text-white animate-pulse"
                      : "bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {isListening ? (
                    <>
                      <MicOff className="h-3.5 w-3.5" />
                      <span>Listening (Click to Stop)...</span>
                    </>
                  ) : (
                    <>
                      <Mic className="h-3.5 w-3.5 text-cyan-400" />
                      <span>Voice Answer (Speech-to-Text)</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setCandidateAnswer("")}
                  className="text-[11px] text-slate-400 hover:text-rose-400 transition-colors"
                >
                  Clear
                </button>
              </div>
            </div>

            <textarea
              rows={8}
              value={candidateAnswer}
              onChange={(e) => setCandidateAnswer(e.target.value)}
              placeholder="Structure your answer with clarity: explain the core mechanism, how components interact, edge cases, and relevant architectural trade-offs..."
              disabled={evaluating || !!lastEvaluation}
              className="w-full p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0B151E] text-slate-900 dark:text-white text-xs sm:text-sm font-mono leading-relaxed focus:outline-none focus:border-cyan-500 transition-all resize-y disabled:opacity-60"
            />

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-1">
              <span className="text-[11px] font-bold text-slate-400">
                Word count: {candidateAnswer.trim() ? candidateAnswer.trim().split(/\s+/).length : 0} words
              </span>

              {!lastEvaluation && (
                <button
                  type="button"
                  onClick={handleSubmitAnswer}
                  disabled={evaluating || !candidateAnswer.trim()}
                  className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:brightness-110 text-[#0B151E] font-black text-xs shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                >
                  {evaluating ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      <span>Evaluating Answer with SambaNova...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Submit Answer for AI Evaluation</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* AI EVALUATION FEEDBACK CARD */}
          {lastEvaluation && (
            <div className="p-6 sm:p-7 rounded-3xl border border-cyan-500/40 bg-gradient-to-b from-cyan-950/20 via-[#0E1A2C] to-[#0E1A2C] shadow-2xl space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-3 rounded-2xl border ${
                    lastEvaluation.isCorrect
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                      : "bg-amber-500/10 border-amber-500/30 text-amber-400"
                  }`}>
                    {lastEvaluation.isCorrect ? <CheckCircle2 className="h-6 w-6" /> : <AlertCircle className="h-6 w-6" />}
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">
                      AI Diagnostic Evaluation: {lastEvaluation.isCorrect ? "Technically Accurate ✓" : "Partially Correct / Incomplete"}
                    </h3>
                    <p className="text-xs text-slate-400">
                      Evaluated on accuracy, conceptual understanding, completeness, and communication.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Answer Score</span>
                    <p className="text-2xl font-black text-cyan-400">{lastEvaluation.score}%</p>
                  </div>
                </div>
              </div>

              {/* Metric Breakdown Bars */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "Technical Accuracy", val: lastEvaluation.technicalAccuracy },
                  { label: "Concept Understanding", val: lastEvaluation.conceptUnderstanding },
                  { label: "Completeness", val: lastEvaluation.completeness },
                  { label: "Communication", val: lastEvaluation.communication },
                ].map(({ label, val }) => (
                  <div key={label} className="p-3 rounded-2xl border border-white/5 bg-white/5 space-y-1.5">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className="text-slate-400">{label}</span>
                      <span className="text-white font-mono">{val}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-teal-400 transition-all duration-500"
                        style={{ width: `${val}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Feedback Text */}
              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-300">
                  Constructive Assessment:
                </h4>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-sans bg-black/20 p-4 rounded-2xl border border-white/5">
                  {lastEvaluation.feedback}
                </p>
              </div>

              {/* Missing Concepts pills */}
              {Array.isArray(lastEvaluation.missingConcepts) && lastEvaluation.missingConcepts.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-black uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5" /> Missing or Underexplained Concepts:
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {lastEvaluation.missingConcepts.map((mc, i) => (
                      <span key={i} className="text-xs font-mono px-3 py-1 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300">
                        {mc}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Next Action Bar */}
              <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-slate-400">
                  {sessionData?.currentQuestionNumber >= sessionData?.totalQuestions ? (
                    <span className="text-emerald-400 font-bold">✓ Last question evaluated. Ready for full report.</span>
                  ) : (
                    <span>Next question will adapt to your demonstrated score.</span>
                  )}
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  {lastEvaluation.needsFollowUp && lastEvaluation.followUpQuestion && (
                    <button
                      onClick={() => handleNextQuestion(true)}
                      disabled={advancing}
                      className="flex-1 sm:flex-none px-5 py-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 font-black text-xs transition-all flex items-center justify-center gap-1.5"
                    >
                      <span>Take Follow-up Question</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}

                  <button
                    onClick={() => handleNextQuestion(false)}
                    disabled={advancing}
                    className="flex-1 sm:flex-none px-6 py-3 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-[#0B151E] font-black text-xs shadow-lg transition-all flex items-center justify-center gap-1.5"
                  >
                    {sessionData?.currentQuestionNumber >= sessionData?.totalQuestions ? (
                      <>
                        <span>Finish &amp; View Bar Raiser Report</span>
                        <Trophy className="h-4 w-4" />
                      </>
                    ) : (
                      <>
                        <span>Next Question</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════
         SCREEN 3: COMPREHENSIVE FINAL AI FEEDBACK DASHBOARD
         ════════════════════════════════════════════════════════════════════ */}
      {screen === "FEEDBACK" && feedbackReport && (
        <div className="space-y-6 animate-fade-in">
          {/* Header Action Bar */}
          <div className="flex items-center justify-between gap-4">
            <button
              onClick={() => setScreen("SETUP")}
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 font-bold transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Start New AI Interview
            </button>
            <div className="flex items-center gap-2">
              <span className="text-[10px] px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-bold">
                Powered by SambaNova Systems
              </span>
            </div>
          </div>

          {/* Hero Score Card */}
          <div className="p-6 sm:p-8 rounded-3xl border border-cyan-500/30 bg-gradient-to-r from-sky-950/40 via-cyan-950/30 to-[#0B151E] shadow-2xl">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
              <div className="flex items-center gap-6">
                {/* Overall Score Dial */}
                <div className="relative shrink-0 flex items-center justify-center w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-black/40 border-4 border-cyan-500 shadow-xl shadow-cyan-500/20">
                  <div className="text-center">
                    <span className="text-3xl sm:text-4xl font-black text-white">{feedbackReport.overallScore}%</span>
                    <span className="block text-[10px] uppercase font-bold text-cyan-300">Overall</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-500/20 border border-emerald-400/30 text-emerald-300">
                    <Award className="h-3.5 w-3.5" /> Bar Raiser Verdict: {feedbackReport.reinterviewRecommendation?.decision || "Evaluated"}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-white">
                    Technical Assessment Report
                  </h2>
                  <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                    {feedbackReport.summary}
                  </p>
                </div>
              </div>

              {/* 4 Core Pillar Metrics */}
              <div className="grid grid-cols-2 gap-3 w-full lg:w-80 shrink-0">
                {[
                  { label: "Technical Accuracy", val: feedbackReport.technicalScore, color: "text-cyan-400" },
                  { label: "Problem Solving", val: feedbackReport.problemSolvingScore, color: "text-purple-400" },
                  { label: "Communication", val: feedbackReport.communicationScore, color: "text-emerald-400" },
                  { label: "Completeness", val: feedbackReport.completenessScore, color: "text-amber-400" },
                ].map(({ label, val, color }) => (
                  <div key={label} className="p-3.5 rounded-2xl border border-white/10 bg-black/20 space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</span>
                    <p className={`text-xl font-black ${color}`}>{val}%</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Strengths & Weaknesses Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Strengths Card */}
            <div className="p-6 rounded-3xl bg-white dark:bg-[#0E1A2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
              <h3 className="text-sm font-black text-emerald-400 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" /> Demonstrated Technical Strengths:
              </h3>
              <ul className="space-y-2.5">
                {Array.isArray(feedbackReport.strengths) && feedbackReport.strengths.map((str, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
                    <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Weaknesses Card */}
            <div className="p-6 rounded-3xl bg-white dark:bg-[#0E1A2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
              <h3 className="text-sm font-black text-rose-400 flex items-center gap-2">
                <AlertCircle className="h-4 w-4" /> High-Priority Knowledge Gaps:
              </h3>
              <ul className="space-y-2.5">
                {Array.isArray(feedbackReport.weaknesses) && feedbackReport.weaknesses.map((weak, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed p-3 rounded-xl bg-rose-500/5 border border-rose-500/20">
                    <XCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{weak}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Topic Performance Grid */}
          {feedbackReport.topicAnalysis && Object.keys(feedbackReport.topicAnalysis).length > 0 && (
            <div className="p-6 rounded-3xl bg-white dark:bg-[#0E1A2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <BarChart2 className="h-4 w-4 text-cyan-400" /> Topic-Level Competency Breakdown:
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {Object.entries(feedbackReport.topicAnalysis).map(([topicName, tData]) => {
                  const score = typeof tData === "number" ? tData : tData.score || 0;
                  return (
                    <div key={topicName} className="p-4 rounded-2xl border border-white/5 bg-white/5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-white truncate">{topicName}</span>
                        <span className={`text-xs font-black ${score >= 75 ? "text-emerald-400" : score >= 50 ? "text-amber-400" : "text-rose-400"}`}>
                          {score}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${
                            score >= 75 ? "bg-emerald-400" : score >= 50 ? "bg-amber-400" : "bg-rose-400"
                          }`}
                          style={{ width: `${score}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Question-by-Question Accordion Breakdown */}
          {Array.isArray(feedbackReport.questionFeedback) && feedbackReport.questionFeedback.length > 0 && (
            <div className="p-6 rounded-3xl bg-white dark:bg-[#0E1A2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <FileText className="h-4 w-4 text-sky-400" /> Question-by-Question Candidate Transcript &amp; Diagnostic:
              </h3>

              <div className="space-y-3">
                {feedbackReport.questionFeedback.map((qf, idx) => {
                  const isExpanded = expandedQuestionIdx === idx;
                  return (
                    <div key={idx} className="rounded-2xl border border-white/10 bg-white/5 overflow-hidden transition-all">
                      <div
                        onClick={() => setExpandedQuestionIdx(isExpanded ? -1 : idx)}
                        className="p-4 flex items-center justify-between cursor-pointer hover:bg-white/5 transition-colors gap-4"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-7 h-7 rounded-xl bg-cyan-500/20 text-cyan-300 text-xs font-black flex items-center justify-center shrink-0">
                            #{idx + 1}
                          </span>
                          <span className="text-xs sm:text-sm font-black text-white truncate">
                            {qf.question}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className={`text-xs font-black px-2.5 py-0.5 rounded-md border ${
                            qf.score >= 75 ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" : "bg-amber-500/10 border-amber-500/30 text-amber-400"
                          }`}>
                            Score: {qf.score}%
                          </span>
                          {isExpanded ? <ChevronDown className="h-4 w-4 text-slate-400" /> : <ChevronRight className="h-4 w-4 text-slate-400" />}
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="p-5 border-t border-white/5 space-y-4 bg-black/20 text-xs">
                          <div className="space-y-1">
                            <span className="text-[10px] uppercase font-bold text-slate-400">Your Submitted Answer:</span>
                            <p className="font-mono text-slate-200 bg-black/30 p-3 rounded-xl border border-white/5 leading-relaxed">
                              {qf.candidateAnswer}
                            </p>
                          </div>

                          <div className="space-y-1">
                            <span className="text-[10px] uppercase font-bold text-cyan-400">AI Detailed Feedback:</span>
                            <p className="text-slate-300 leading-relaxed">
                              {qf.feedback}
                            </p>
                          </div>

                          {Array.isArray(qf.missingConcepts) && qf.missingConcepts.length > 0 && (
                            <div className="space-y-1">
                              <span className="text-[10px] uppercase font-bold text-rose-400">Missing Key Concepts:</span>
                              <div className="flex flex-wrap gap-1.5 pt-0.5">
                                {qf.missingConcepts.map((mc, mIdx) => (
                                  <span key={mIdx} className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-rose-500/10 border border-rose-500/30 text-rose-300">
                                    {mc}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Actionable Learning & Practice Recommendations */}
          {Array.isArray(feedbackReport.recommendations) && feedbackReport.recommendations.length > 0 && (
            <div className="p-6 rounded-3xl bg-white dark:bg-[#0E1A2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
              <h3 className="text-sm font-black text-amber-400 flex items-center gap-2">
                <Lightbulb className="h-4 w-4" /> Tailored Study Recommendations &amp; Action Plan:
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {feedbackReport.recommendations.map((rec, rIdx) => (
                  <div key={rIdx} className="p-4 rounded-2xl border border-amber-500/20 bg-amber-500/5 space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-black text-amber-300">{rec.weakArea}</h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300">
                        {rec.priority || "Medium"} Priority
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {rec.actionableAdvice}
                    </p>
                    {Array.isArray(rec.topicsToStudy) && rec.topicsToStudy.length > 0 && (
                      <div className="pt-1 flex flex-wrap gap-1.5">
                        {rec.topicsToStudy.map((sub, sIdx) => (
                          <span key={sIdx} className="text-[10px] px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-slate-300">
                            • {sub}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Action Footer */}
          <div className="p-6 rounded-3xl border border-white/10 bg-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h4 className="text-xs font-black text-white">Ready for your next iteration?</h4>
              <p className="text-xs text-slate-400">
                You can review this report anytime in your Interview History.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setScreen("SETUP")}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:brightness-110 text-[#0B151E] font-black text-xs shadow-lg transition-all"
              >
                Start Another AI Interview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════
         SCREEN 4: PAST INTERVIEW SESSIONS HISTORY
         ════════════════════════════════════════════════════════════════════ */}
      {screen === "HISTORY" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setScreen("SETUP")}
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 font-bold transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Back to AI Interview Setup
            </button>
            <span className="text-xs font-bold text-slate-400">
              {historyList.length} Sessions Logged
            </span>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-[#0E1A2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
            <h2 className="text-base font-black text-white flex items-center gap-2">
              <Clock className="h-4 w-4 text-cyan-400" /> Past AI Interview Sessions:
            </h2>

            {historyList.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">
                No previous AI interview sessions recorded. Start your first session!
              </p>
            ) : (
              <div className="space-y-3">
                {historyList.map((item) => (
                  <div
                    key={item.interviewId}
                    className="p-4 rounded-2xl border border-white/10 bg-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-cyan-500/40 transition-all"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-white">{item.technology}</span>
                        <span className="text-slate-500">•</span>
                        <span className="text-xs text-cyan-300 font-bold">{item.topic}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/5 border border-white/10 uppercase">
                          {item.currentDifficulty}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Date: {new Date(item.startedAt).toLocaleDateString()} at {new Date(item.startedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      {item.status === "completed" && (
                        <div className="text-right">
                          <span className="text-[10px] uppercase text-slate-400 font-bold">Score</span>
                          <p className="text-lg font-black text-cyan-400">{item.overallScore}%</p>
                        </div>
                      )}

                      <button
                        onClick={() => handleViewPastReport(item.interviewId)}
                        disabled={feedbackLoading}
                        className="px-4 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-400/30 font-bold text-xs flex items-center gap-1.5 transition-all"
                      >
                        <span>View Report</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
