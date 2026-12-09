"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import api from "@/api";
import InterviewHeader from "./InterviewHeader";
import InterviewStage from "./InterviewStage";
import InterviewControls from "./InterviewControls";
import {
  Keyboard,
  X,
  Send,
  AlertCircle,
  FileText,
  RefreshCw,
} from "lucide-react";
import { speakText as speakWithTTS, cancelSpeech } from "@/services/ttsService";

/**
 * AIInterviewRoom (InterviewPage)
 * Single-Page Immersive 16:9 AI Interview Workspace:
 * - Header: InterviewFlow • Technical Interview • Question 04 / 10 • 12:42 • ● Connected
 * - Stage Left: ConversationPanel + compact topic strip
 * - Stage Right: AI Interviewer (top) & Candidate Video (bottom)
 * - Stage Bottom: Fixed sticky InterviewControls dock
 *
 * State Machine:
 * IDLE -> AI_SPEAKING -> WAITING_FOR_CANDIDATE -> CANDIDATE_SPEAKING -> PROCESSING -> THINKING -> NEXT_QUESTION
 */
export default function AIInterviewRoom({
  initialSession,
  user,
  isDark = true,
  onComplete = null,
  onExit = null,
}) {
  // Session & Question State
  const [sessionData, setSessionData] = useState(initialSession);
  const [currentQuestion, setCurrentQuestion] = useState(initialSession?.question || null);
  const [currentDifficulty, setCurrentDifficulty] = useState(initialSession?.currentDifficulty || "medium");
  const [questionNumber, setQuestionNumber] = useState(initialSession?.currentQuestionNumber || 1);
  const [totalQuestions, setTotalQuestions] = useState(initialSession?.totalQuestions || 6);

  // State Machine: "IDLE" | "AI_SPEAKING" | "WAITING_FOR_CANDIDATE" | "CANDIDATE_SPEAKING" | "PROCESSING" | "THINKING" | "COMPLETED"
  const [roomState, setRoomState] = useState("AI_SPEAKING");

  // Media Controls State
  const [micMuted, setMicMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [speakerMuted, setSpeakerMuted] = useState(false);
  const [isCVSummaryOpen, setIsCVSummaryOpen] = useState(false);

  // Conversation & Candidate Answer State
  const [messages, setMessages] = useState([]);
  const [candidateSpeechText, setCandidateSpeechText] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [isTextModeOpen, setIsTextModeOpen] = useState(false);
  const [manualTextAnswer, setManualTextAnswer] = useState("");
  const [currentSubtitle, setCurrentSubtitle] = useState("");
  const [speechCharIndex, setSpeechCharIndex] = useState(0);
  const [lastEvaluation, setLastEvaluation] = useState(null);
  const [interruptionMessage, setInterruptionMessage] = useState(null);
  const [apiError, setApiError] = useState(null);

  // Audio Context & Analyser for Candidate Mic Waveform
  const [audioAnalyser, setAudioAnalyser] = useState(null);
  const audioContextRef = useRef(null);
  const micStreamRef = useRef(null);

  // Speech Recognition & Silence Detection Refs
  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const speechAccumulatorRef = useRef("");
  const isSpeechSupportedRef = useRef(false);
  const stopAISpeechRef = useRef(null);
  const speechIdRef = useRef(0);

  // Candidate Name
  const candidateName = user?.fullName || user?.name || sessionData?.candidateProfile?.candidate?.name || "Candidate";

  // Add a message to the live conversation transcript (deduplicate consecutive identical messages)
  const addTranscriptMessage = useCallback((role, content, extra = {}) => {
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setMessages((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.role === role && last.content === content) {
        return prev;
      }
      return [
        ...prev,
        {
          role, // "interviewer" | "candidate"
          content,
          timestamp: time,
          ...extra,
        },
      ];
    });
  }, []);

  // Text-To-Speech (Single Soft Girl Voice & Phoneme Timing)
  const speakText = useCallback(
    (textToSpeak, onFinished = null) => {
      if (!textToSpeak) {
        if (onFinished) onFinished();
        return;
      }

      const currentSpeechId = ++speechIdRef.current;
      setCurrentSubtitle(textToSpeak);
      setSpeechCharIndex(0);
      setRoomState("AI_SPEAKING");

      if (speakerMuted || typeof window === "undefined" || !("speechSynthesis" in window)) {
        // Fallback timing if audio is muted or unsupported
        const totalLen = textToSpeak.length;
        let currentIdx = 0;
        const fallbackTimer = setInterval(() => {
          currentIdx += 4;
          setSpeechCharIndex(currentIdx);
          if (currentIdx >= totalLen) clearInterval(fallbackTimer);
        }, 110);

        const words = textToSpeak.split(" ").length;
        const simulatedDurationMs = Math.min(8000, Math.max(2000, words * 190));
        setTimeout(() => {
          clearInterval(fallbackTimer);
          if (speechIdRef.current !== currentSpeechId) return;
          setSpeechCharIndex(0);
          setCurrentSubtitle("");
          setRoomState("WAITING_FOR_CANDIDATE");
          if (onFinished) onFinished();
        }, simulatedDurationMs);
        return;
      }

      const finishSpeech = () => {
        if (speechIdRef.current !== currentSpeechId) return;
        setCurrentSubtitle("");
        setSpeechCharIndex(0);
        setRoomState("WAITING_FOR_CANDIDATE");
        if (onFinished) onFinished();
      };

      speakWithTTS({
        text: textToSpeak,
        rate: 0.92,
        pitch: 1.08,
        volume: 0.85,
        onBoundary: (event) => {
          if (speechIdRef.current === currentSpeechId && event.charIndex !== undefined) {
            setSpeechCharIndex(event.charIndex);
          }
        },
        onStart: () => {
          if (speechIdRef.current === currentSpeechId) {
            setRoomState("AI_SPEAKING");
            setSpeechCharIndex(0);
          }
        },
        onEnd: finishSpeech,
        onError: finishSpeech,
      });
    },
    [speakerMuted]
  );

  // Stop AI Speech (e.g. on candidate interruption)
  const stopAISpeech = useCallback(() => {
    speechIdRef.current += 1;
    cancelSpeech();
    setCurrentSubtitle("");
    setSpeechCharIndex(0);
    setRoomState("WAITING_FOR_CANDIDATE");
  }, []);

  useEffect(() => {
    stopAISpeechRef.current = stopAISpeech;
  }, [stopAISpeech]);

  // Initialize Microphone & Web Audio Analyser
  useEffect(() => {
    let active = true;

    async function initAudio() {
      try {
        let stream = null;
        if (sessionData?.stream && sessionData.stream.getAudioTracks().length > 0) {
          stream = sessionData.stream;
        } else if (navigator.mediaDevices?.getUserMedia) {
          try {
            stream = await navigator.mediaDevices.getUserMedia({
              audio: { echoCancellation: true, noiseSuppression: true },
            });
          } catch (audioErr) {
            console.warn("Hardware mic unavailable, continuing in silent fallback mode:", audioErr);
          }
        }

        if (!active || !stream) return;
        micStreamRef.current = stream;

        stream.getAudioTracks().forEach((track) => {
          track.onended = () => {
            setInterruptionMessage("Your microphone connection was interrupted.");
            stopListening();
            setRoomState("IDLE");
          };
        });

        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          audioContextRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 64;
          source.connect(analyser);
          setAudioAnalyser(analyser);
        }
      } catch (err) {
        console.warn("Candidate mic audio context error:", err);
      }
    }

    initAudio();

    return () => {
      active = false;
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (audioContextRef.current && audioContextRef.current.state !== "closed") {
        audioContextRef.current.close().catch(() => {});
      }
    };
  }, []);

  // Web Speech Recognition for Candidate Answer
  useEffect(() => {
    if (typeof window === "undefined") return;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      isSpeechSupportedRef.current = false;
      return;
    }

    isSpeechSupportedRef.current = true;
    const recog = new SpeechRecognition();
    recog.continuous = true;
    recog.interimResults = true;
    recog.lang = "en-US";

    recog.onresult = (event) => {
      let finalChunk = "";
      let interimChunk = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalChunk += transcript + " ";
        } else {
          interimChunk += transcript;
        }
      }

      // Stop AI speech if candidate starts speaking
      if ((finalChunk.trim() || interimChunk.trim()) && stopAISpeechRef.current) {
        stopAISpeechRef.current();
      }

      if (finalChunk) {
        speechAccumulatorRef.current += finalChunk;
        setCandidateSpeechText(speechAccumulatorRef.current);
      }
      setInterimTranscript(interimChunk);
      setRoomState("CANDIDATE_SPEAKING");

      // Auto-submit after silence
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = setTimeout(() => {
        if (speechAccumulatorRef.current.trim().length > 15) {
          handleAutoSubmitCandidateAnswer();
        }
      }, 2800);
    };

    recog.onerror = (e) => {
      if (e.error !== "no-speech") {
        console.warn("Speech recognition error:", e.error);
      }
    };

    recognitionRef.current = recog;

    return () => {
      try {
        recog.stop();
      } catch {}
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    };
  }, []);

  // Start Candidate Listening
  const startListening = useCallback(() => {
    if (micMuted) return;
    speechAccumulatorRef.current = "";
    setCandidateSpeechText("");
    setInterimTranscript("");
    setRoomState("WAITING_FOR_CANDIDATE");

    if (recognitionRef.current && isSpeechSupportedRef.current) {
      try {
        recognitionRef.current.start();
      } catch {}
    }
  }, [micMuted]);

  // Stop Candidate Listening
  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    setInterimTranscript("");
  }, []);

  // Automatic Answer Submission triggered by Silence Detection
  const handleAutoSubmitCandidateAnswer = useCallback(() => {
    stopListening();
    const finalAnswer = speechAccumulatorRef.current.trim();
    if (finalAnswer.length > 5) {
      submitCandidateAnswer(finalAnswer);
    }
  }, [stopListening]);

  // Submit Answer to Backend (Evaluated by SambaNova)
  const submitCandidateAnswer = async (answerText, { skipTranscript = false } = {}) => {
    const textToSubmit = (answerText || candidateSpeechText || manualTextAnswer).trim();
    if (!textToSubmit) return;

    stopListening();
    setApiError(null);
    setRoomState("PROCESSING");

    // Add candidate's answer to the conversation transcript (avoid duplicates on retry)
    if (!skipTranscript) {
      addTranscriptMessage("candidate", textToSubmit);
    }
    setCandidateSpeechText("");
    setManualTextAnswer("");
    speechAccumulatorRef.current = "";

    try {
      const interviewId = sessionData?.interviewId;
      const questionId = currentQuestion?.id;

      // Handle CV-based turn progression
      if (sessionData?.isCVSession || sessionData?.candidateProfile) {
        const res = await api.post(`/ai-interview/${interviewId}/turn`, {
          candidateAnswer: textToSubmit,
        });

        if (res.data?.success) {
          const turnData = res.data.data;
          setLastEvaluation(turnData.evaluation);

          if (turnData.isCompleted) {
            const speechReaction = turnData.interviewerSpeech || "Thank you. That brings us to the end of the interview. I am now synthesizing your feedback report.";
            addTranscriptMessage("interviewer", speechReaction);
            speakText(speechReaction, () => {
              setRoomState("COMPLETED");
              stopListening();
              stopAISpeech();
              if (onComplete) {
                onComplete(turnData.feedback);
              }
            });
            return;
          }

          const speechReaction = turnData.interviewerSpeech || turnData.currentTurn?.speechText;
          const nextQText = turnData.interviewerDisplay || turnData.currentTurn?.displayText;

          if (turnData.currentTurn?.questionNumber) {
            setQuestionNumber(turnData.currentTurn.questionNumber);
          }

          setCurrentQuestion({
            id: turnData.currentTurn?.questionId || `CV_Q_${questionNumber + 1}`,
            title: turnData.currentTurn?.title || "Technical Question",
            question: nextQText,
            stage: turnData.currentTurn?.stage,
          });

          addTranscriptMessage("interviewer", speechReaction);
          speakText(speechReaction, () => {
            startListening();
          });
          return;
        }
        throw new Error(res.data?.message || "AI interviewer did not return a valid response.");
      }

      // Standard Mock Interview Progression Fallback
      const res = await api.post(`/ai-interview/${interviewId}/answer`, {
        questionId,
        candidateAnswer: textToSubmit,
      });

      if (res.data?.success) {
        const evalData = res.data.data?.evaluation;
        const convResponse = res.data.data?.conversationalResponse;
        setLastEvaluation(evalData);

        const speechReaction = convResponse?.speechText || "Thank you for that explanation. Let's proceed.";
        addTranscriptMessage("interviewer", speechReaction);

        speakText(speechReaction, () => {
          if (convResponse?.isLastQuestion || questionNumber >= totalQuestions) {
            handleInterviewCompletion();
          } else {
            handleAdvanceToNextQuestion();
          }
        });
      } else {
        throw new Error(res.data?.message || "AI evaluation failed. Please retry.");
      }
    } catch (err) {
      console.error("Submit answer error:", err);
      const isTimeoutOrNetwork = !err.response || err.code === "ECONNABORTED";
      const msg =
        err.response?.data?.code === "AI_SERVICE_UNAVAILABLE"
          ? "AI evaluation service is temporarily unavailable. Your answer is saved — please retry."
          : isTimeoutOrNetwork
          ? "No response from the AI server. Please check your connection and retry."
          : err.response?.data?.message || err.message || "Failed to evaluate your answer. Please retry.";

      setApiError({
        message: msg,
        retryAction: "submit",
        failedAnswer: textToSubmit,
      });
      setRoomState("WAITING_FOR_CANDIDATE");
      startListening();
    }
  };

  // Advance to Next Question
  const handleAdvanceToNextQuestion = async () => {
    try {
      setApiError(null);
      setRoomState("PROCESSING");
      const interviewId = sessionData?.interviewId;

      const res = await api.post(`/ai-interview/${interviewId}/next-question`, {
        followUpRequested: false,
      });

      if (res.data?.success) {
        const nextData = res.data.data;
        if (nextData.isCompleted) {
          handleInterviewCompletion();
          return;
        }

        setQuestionNumber(nextData.currentQuestionNumber);
        setCurrentDifficulty(nextData.currentDifficulty || currentDifficulty);
        setCurrentQuestion(nextData.question);

        const questionSpeech = nextData.questionSpeech || nextData.question?.question;
        addTranscriptMessage("interviewer", questionSpeech);

        speakText(questionSpeech, () => {
          startListening();
        });
      } else {
        throw new Error(res.data?.message || "Could not load the next question.");
      }
    } catch (err) {
      console.error("Next question error:", err);
      const isTimeoutOrNetwork = !err.response || err.code === "ECONNABORTED";
      const msg = isTimeoutOrNetwork
        ? "No response from the AI server while loading the next question. Please retry."
        : err.response?.data?.message || err.message || "Failed to load the next question. Please retry.";

      setApiError({
        message: msg,
        retryAction: "next",
      });
      setRoomState("WAITING_FOR_CANDIDATE");
      startListening();
    }
  };

  // Interview Completion Flow
  const handleInterviewCompletion = async () => {
    stopListening();
    stopAISpeech();
    setApiError(null);
    setRoomState("PROCESSING");

    try {
      const interviewId = sessionData?.interviewId;
      const res = await api.post(`/ai-interview/${interviewId}/complete`);

      if (res.data?.success) {
        setRoomState("COMPLETED");
        if (onComplete) {
          onComplete(res.data.data?.feedback);
        }
      } else {
        throw new Error(res.data?.message || "Failed to generate your final feedback report.");
      }
    } catch (err) {
      console.error("Interview completion error:", err);
      const isTimeoutOrNetwork = !err.response || err.code === "ECONNABORTED";
      const msg = isTimeoutOrNetwork
        ? "No response from the AI server while generating your feedback report. Please retry."
        : err.response?.data?.message || err.message || "Failed to complete the interview. Please retry.";

      setApiError({
        message: msg,
        retryAction: "complete",
      });
      setRoomState("WAITING_FOR_CANDIDATE");
    }
  };

  // Initial Welcome / Introduction Speech on Mount
  useEffect(() => {
    let active = true;

    // CV-based Session Intro
    if (initialSession?.isCVSession || initialSession?.candidateProfile) {
      const cvSpeech =
        initialSession?.currentTurn?.speechText ||
        initialSession?.introductionSpeech ||
        `Hi ${candidateName}, welcome to InterviewFlow. I'm Sarah Jenkins, your technical interviewer today. I'll be conducting your interview based on the experience and projects you've shared in your resume. Before we dive into the technical details, could you briefly introduce yourself and share what you've been working on recently?`;

      addTranscriptMessage("interviewer", cvSpeech);
      speakText(cvSpeech, () => {
        if (!active) return;
        startListening();
      });

      return () => {
        active = false;
        stopAISpeech();
        stopListening();
      };
    }

    const introSpeech =
      initialSession?.introductionSpeech ||
      `Hello ${candidateName}! Welcome to your technical interview at InterviewFlow. I'm Sarah Jenkins, your technical interviewer today. We'll be exploring your practical knowledge of ${initialSession?.technology || "Full Stack"}. Feel free to think aloud and explain your reasoning. Whenever you're ready, let me know and we'll begin.`;

    const firstQuestionSpeech =
      initialSession?.questionSpeech ||
      `Let's begin with our first question: ${initialSession?.question?.question || "Can you explain your approach?"}`;

    addTranscriptMessage("interviewer", introSpeech);
    speakText(introSpeech, () => {
      if (!active) return;
      addTranscriptMessage("interviewer", firstQuestionSpeech);
      speakText(firstQuestionSpeech, () => {
        if (!active) return;
        startListening();
      });
    });

    return () => {
      active = false;
      stopAISpeech();
      stopListening();
    };
  }, []);

  const activeProject =
    sessionData?.candidateProfile?.projects?.[0]?.name ||
    sessionData?.candidateProfile?.recommendedInterviewPath?.focusProjects?.[0] ||
    "";

  return (
    <div
      className={`fixed inset-0 z-50 h-screen w-screen overflow-hidden flex flex-col justify-between p-3 sm:p-4 gap-3 select-none transition-colors ${
        isDark ? "bg-black text-zinc-50" : "bg-white text-zinc-950"
      }`}
    >
      <div className="w-full max-w-7xl mx-auto flex-1 min-h-0 flex flex-col gap-3">
        {/* ══════════════ 1. MINIMAL HEADER BAR ══════════════ */}
        <InterviewHeader
          questionNumber={questionNumber}
          totalQuestions={totalQuestions}
          interviewTopic={sessionData?.candidateProfile?.candidate?.headline || `${sessionData?.technology || "Technical"} Interview`}
          isConnected={!interruptionMessage && !apiError}
          isTimerRunning={roomState !== "COMPLETED"}
          isDark={isDark}
        />

        {/* Device Connection Interruption Alert */}
        {interruptionMessage && (
          <div
            className={`w-full p-4 rounded-2xl border text-xs sm:text-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in ${
              isDark
                ? "bg-amber-500/10 border-amber-500/30 text-amber-200"
                : "bg-amber-50 border-amber-300 text-amber-950"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className={`w-5 h-5 shrink-0 ${isDark ? "text-amber-400" : "text-amber-600"}`} />
              <div>
                <span className={`font-bold block ${isDark ? "text-amber-100" : "text-amber-950"}`}>
                  {interruptionMessage}
                </span>
                <span className={`text-xs ${isDark ? "text-amber-300/80" : "text-amber-800"}`}>
                  The interview has been paused to protect your progress. Reconnect to resume.
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={async () => {
                try {
                  const newStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
                  micStreamRef.current = newStream;
                  setInterruptionMessage(null);
                  setRoomState("WAITING_FOR_CANDIDATE");
                  startListening();
                } catch {
                  setInterruptionMessage("Unable to reconnect devices. Please check browser permissions and click again.");
                }
              }}
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-sm transition-colors shrink-0"
            >
              Reconnect &amp; Continue
            </button>
          </div>
        )}

        {/* API Connection / Timeout Error Alert */}
        {apiError && (
          <div
            className={`w-full p-4 rounded-2xl border text-xs sm:text-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in ${
              isDark
                ? "bg-red-500/10 border-red-500/30 text-red-200"
                : "bg-red-50 border-red-200 text-red-950"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className={`w-5 h-5 shrink-0 ${isDark ? "text-red-400" : "text-red-600"}`} />
              <div>
                <span className={`font-bold block ${isDark ? "text-red-100" : "text-red-950"}`}>
                  AI Service Connection Issue
                </span>
                <span className={`text-xs ${isDark ? "text-red-300/90" : "text-red-700"}`}>
                  {apiError.message}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (apiError.retryAction === "submit" && apiError.failedAnswer) {
                    submitCandidateAnswer(apiError.failedAnswer, { skipTranscript: true });
                  } else if (apiError.retryAction === "next") {
                    handleAdvanceToNextQuestion();
                  } else if (apiError.retryAction === "complete") {
                    handleInterviewCompletion();
                  }
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-sm transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
              {apiError.retryAction === "complete" && onExit ? (
                <button
                  type="button"
                  onClick={onExit}
                  className={`px-3 py-2 rounded-xl border font-semibold text-xs transition-colors cursor-pointer ${
                    isDark
                      ? "border-red-500/30 hover:bg-red-500/20 text-red-200"
                      : "border-red-300 hover:bg-red-100 text-red-800"
                  }`}
                >
                  Exit Room
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setApiError(null)}
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    isDark ? "hover:bg-red-500/20 text-red-300" : "hover:bg-red-100 text-red-700"
                  }`}
                  title="Dismiss"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* ══════════════ 2. CLEAN 2-COLUMN STAGE (CHAT LEFT, VIDEOS RIGHT) ══════════════ */}
        <InterviewStage
          className="flex-1 min-h-0"
          state={roomState}
          interviewerAvatar="/avatars/female_interviewer_hd.jpg"
          interviewerName="AI Interviewer"
          candidateName={candidateName}
          stream={sessionData?.stream}
          micMuted={micMuted}
          cameraOff={cameraOff}
          speakerMuted={speakerMuted}
          currentSubtitle={currentSubtitle}
          speechCharIndex={speechCharIndex}
          audioAnalyser={audioAnalyser}
          currentQuestionNumber={questionNumber}
          totalQuestions={totalQuestions}
          currentTopic={currentQuestion?.title || "Technical Deep Dive"}
          activeProjectName={activeProject}
          messages={messages}
          interimTranscript={interimTranscript}
          candidateSpeechText={candidateSpeechText}
          isDark={isDark}
          onToggleSpeaker={() => setSpeakerMuted((prev) => !prev)}
          onToggleMic={() => {
            setMicMuted((prev) => {
              const next = !prev;
              if (next) stopListening();
              else startListening();
              return next;
            });
          }}
          onToggleCamera={() => setCameraOff((prev) => !prev)}
        />

        {/* ══════════════ 3. TEXT MODE ACCESSIBILITY FALLBACK DRAWER ══════════════ */}
        {isTextModeOpen && (
          <div
            className={`w-full rounded-2xl border p-4 sm:p-5 shadow-2xl animate-in slide-in-from-bottom duration-200 ${
              isDark
                ? "bg-zinc-950 border-white/15 text-zinc-100"
                : "bg-white border-zinc-200 text-zinc-950"
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Keyboard className="w-4 h-4" />
                <h4 className="text-sm font-bold">
                  Manual Text Input Fallback (Accessibility)
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setIsTextModeOpen(false)}
                className={`p-1 rounded-lg transition-colors ${
                  isDark ? "hover:bg-zinc-900 text-zinc-400 hover:text-white" : "hover:bg-zinc-100 text-zinc-500 hover:text-zinc-950"
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className={`text-xs mb-2 ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
              Type or refine your response below. You can use this if you are in a noisy room or prefer typing:
            </p>
            <textarea
              value={manualTextAnswer}
              onChange={(e) => setManualTextAnswer(e.target.value)}
              placeholder="Type your technical explanation here..."
              rows={3}
              className={`w-full p-3 rounded-xl border text-xs sm:text-sm focus:outline-none resize-none font-mono ${
                isDark
                  ? "bg-black border-white/15 text-zinc-100 focus:border-white/40 placeholder:text-zinc-600"
                  : "bg-zinc-50 border-zinc-300 text-zinc-950 focus:border-zinc-950 placeholder:text-zinc-400"
              }`}
            />
            <div className="flex justify-end gap-2 mt-3">
              <button
                type="button"
                onClick={() => setIsTextModeOpen(false)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                  isDark
                    ? "bg-zinc-900 border-white/10 text-zinc-300 hover:bg-zinc-800"
                    : "bg-zinc-100 border-zinc-200 text-zinc-700 hover:bg-zinc-200"
                }`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  submitCandidateAnswer(manualTextAnswer);
                  setIsTextModeOpen(false);
                }}
                disabled={!manualTextAnswer.trim()}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold disabled:opacity-40 transition-colors ${
                  isDark
                    ? "bg-white hover:bg-zinc-200 text-black"
                    : "bg-zinc-950 hover:bg-zinc-800 text-white"
                }`}
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit Typed Answer</span>
              </button>
            </div>
          </div>
        )}

        {/* ══════════════ 4. FIXED BOTTOM ACTION BAR ══════════════ */}
        <InterviewControls
          micMuted={micMuted}
          cameraOff={cameraOff}
          speakerMuted={speakerMuted}
          isCandidateSpeaking={roomState === "CANDIDATE_SPEAKING"}
          isListening={roomState === "WAITING_FOR_CANDIDATE"}
          isEvaluating={roomState === "PROCESSING" || roomState === "THINKING"}
          canFinishAnswer={
            roomState === "CANDIDATE_SPEAKING" ||
            (roomState === "WAITING_FOR_CANDIDATE" && candidateSpeechText.trim().length > 3) ||
            manualTextAnswer.trim().length > 3
          }
          isDark={isDark}
          onToggleMic={() => {
            setMicMuted((prev) => {
              const next = !prev;
              if (next) stopListening();
              else startListening();
              return next;
            });
          }}
          onToggleCamera={() => setCameraOff((prev) => !prev)}
          onToggleSpeaker={() => {
            setSpeakerMuted((prev) => {
              const next = !prev;
              if (next) stopAISpeech();
              return next;
            });
          }}
          onFinishAnswer={() => {
            const answer = manualTextAnswer.trim() || candidateSpeechText.trim() || speechAccumulatorRef.current.trim();
            submitCandidateAnswer(answer);
          }}
          onNextQuestion={handleAdvanceToNextQuestion}
          onEndInterview={() => {
            if (confirm("Are you sure you want to conclude the interview and view your final Bar Raiser feedback report?")) {
              handleInterviewCompletion();
            }
          }}
          onToggleTextInput={() => setIsTextModeOpen((prev) => !prev)}
          isTextModeOpen={isTextModeOpen}
        />

        {/* ══════════════ CV BLUEPRINT SLIDE-OVER DRAWER ══════════════ */}
        {isCVSummaryOpen && sessionData?.candidateProfile && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end animate-in fade-in duration-200">
            <div
              className={`w-full max-w-md border-l p-6 h-full overflow-y-auto shadow-2xl flex flex-col justify-between ${
                isDark ? "bg-zinc-950 border-white/10 text-zinc-50" : "bg-white border-zinc-200 text-zinc-950"
              }`}
            >
              <div>
                <div className={`flex items-center justify-between pb-4 border-b mb-5 ${isDark ? "border-white/10" : "border-zinc-200"}`}>
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-8 h-8 rounded-xl border flex items-center justify-center ${
                        isDark ? "bg-zinc-900 border-white/15 text-white" : "bg-zinc-100 border-zinc-200 text-zinc-950"
                      }`}
                    >
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold">Extracted CV Blueprint</h3>
                      <span className={`text-[11px] font-medium ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>
                        Session Roadmap
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsCVSummaryOpen(false)}
                    className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
                      isDark ? "hover:bg-zinc-900 text-zinc-400 hover:text-white" : "hover:bg-zinc-100 text-zinc-500 hover:text-zinc-950"
                    }`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Candidate Info */}
                <div
                  className={`p-4 rounded-xl border mb-4 ${
                    isDark ? "bg-zinc-900/70 border-white/10" : "bg-zinc-50 border-zinc-200"
                  }`}
                >
                  <h4 className="text-sm font-bold">
                    {sessionData.candidateProfile.candidate?.name || candidateName}
                  </h4>
                  <p className={`text-xs font-medium mt-0.5 ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
                    {sessionData.candidateProfile.candidate?.headline || "Software Engineer"}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {(sessionData.candidateProfile.technicalProfile?.primarySkills || []).slice(0, 6).map((s, idx) => (
                      <span
                        key={idx}
                        className={`px-2 py-0.5 rounded-md border text-[10px] font-medium ${
                          isDark ? "bg-zinc-950 border-white/15 text-zinc-200" : "bg-white border-zinc-200 text-zinc-800"
                        }`}
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Detected Projects */}
                <div className="mb-4">
                  <span className={`text-[11px] font-bold uppercase tracking-wider block mb-2 ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>
                    Detected Projects ({sessionData.candidateProfile.projects?.length || 0})
                  </span>
                  <div className="space-y-2">
                    {(sessionData.candidateProfile.projects || []).map((proj, pIdx) => (
                      <div
                        key={pIdx}
                        className={`p-3 rounded-xl border text-xs ${
                          isDark ? "bg-zinc-900/50 border-white/10" : "bg-zinc-50 border-zinc-200"
                        }`}
                      >
                        <span className="font-bold block">{proj.name}</span>
                        <span className={`text-[11px] block mt-0.5 line-clamp-2 ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
                          {proj.description}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Planned Stages */}
                <div>
                  <span className={`text-[11px] font-bold uppercase tracking-wider block mb-2 ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>
                    Interview Stage Progression
                  </span>
                  <div className="space-y-2">
                    {(sessionData.candidateProfile.recommendedInterviewPath?.stages || []).map((stg, sIdx) => {
                      const isCurrent = sIdx + 1 === questionNumber;
                      const isPast = sIdx + 1 < questionNumber;
                      return (
                        <div
                          key={sIdx}
                          className={`p-2.5 rounded-xl border text-xs flex items-center justify-between ${
                            isCurrent
                              ? isDark
                                ? "bg-zinc-900 border-white/30 text-white"
                                : "bg-zinc-100 border-zinc-950 text-zinc-950"
                              : isPast
                              ? isDark
                                ? "bg-zinc-900/40 border-white/10 text-zinc-300"
                                : "bg-zinc-50 border-zinc-200 text-zinc-700"
                              : isDark
                              ? "bg-zinc-950 border-white/5 text-zinc-500"
                              : "bg-white border-zinc-200 text-zinc-400"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-5 h-5 rounded-md flex items-center justify-center font-bold text-[10px] ${
                                isCurrent
                                  ? isDark
                                    ? "bg-white text-black"
                                    : "bg-zinc-950 text-white"
                                  : isDark
                                  ? "bg-zinc-800 text-zinc-300"
                                  : "bg-zinc-200 text-zinc-700"
                              }`}
                            >
                              {sIdx + 1}
                            </span>
                            <span className="font-medium text-[11px]">{stg.title}</span>
                          </div>
                          {isCurrent && (
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                                isDark ? "bg-white text-black" : "bg-zinc-950 text-white"
                              }`}
                            >
                              Current
                            </span>
                          )}
                          {isPast && (
                            <span className={`text-[10px] font-bold ${isDark ? "text-emerald-400" : "text-emerald-600"}`}>
                              ✓ Done
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className={`pt-4 border-t mt-4 ${isDark ? "border-white/10" : "border-zinc-200"}`}>
                <button
                  type="button"
                  onClick={() => setIsCVSummaryOpen(false)}
                  className={`w-full py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                    isDark
                      ? "bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-white/10"
                      : "bg-zinc-100 hover:bg-zinc-200 text-zinc-900 border border-zinc-200"
                  }`}
                >
                  Close Drawer
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
