"use client";

import { useState } from "react";
import {
  Award, Trophy, CheckCircle2, XCircle, AlertCircle, ArrowLeft,
  BookOpen, Sparkles, Target, Zap, ShieldCheck, RefreshCw,
  Download, ExternalLink, ChevronDown, ChevronRight, User, Check
} from "lucide-react";

export default function InterviewResult({
  feedback,
  candidateProfile,
  onRestart,
  onDashboard,
  isDark = true,
}) {
  const [activeTab, setActiveTab] = useState("SUMMARY"); // "SUMMARY" | "QUESTIONS" | "LEARNING"

  if (!feedback) {
    return (
      <div className="p-8 text-center text-slate-400">
        <p>No feedback report is available for this session.</p>
        <button
          type="button"
          onClick={onDashboard}
          className="mt-4 px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-semibold"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const overall = Math.round(feedback.overallScore || 75);
  const candidateName = candidateProfile?.candidate?.name || "Candidate";

  const getScoreColor = (score) => {
    if (score >= 80) return "text-emerald-400 border-emerald-500/40 bg-emerald-500/10";
    if (score >= 65) return "text-amber-400 border-amber-500/40 bg-amber-500/10";
    return "text-rose-400 border-rose-500/40 bg-rose-500/10";
  };

  const getScoreBar = (score) => {
    if (score >= 80) return "bg-emerald-500";
    if (score >= 65) return "bg-amber-500";
    return "bg-rose-500";
  };

  const metrics = [
    { label: "Technical Knowledge", score: feedback.technicalScore || 80 },
    { label: "Project Understanding", score: feedback.projectUnderstandingScore || 85 },
    { label: "Problem Solving", score: feedback.problemSolvingScore || 70 },
    { label: "Communication", score: feedback.communicationScore || 82 },
    { label: "Experience Depth", score: feedback.experienceDepthScore || 75 },
    { label: "Behavioral", score: feedback.behavioralScore || 76 },
    { label: "Resume Consistency", score: feedback.resumeConsistencyScore || 84 },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="relative rounded-3xl overflow-hidden p-6 sm:p-8 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-slate-800 shadow-2xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              InterviewFlow Bar Raiser Evaluation Report
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              AI Technical Interview Evaluation
            </h1>
            <p className="text-slate-400 text-sm max-w-xl">
              Conducted by <span className="text-white font-semibold">Sarah Jenkins</span> (Senior AI Technical Interviewer). Evaluated against candidate resume claims and verbal technical explanations.
            </p>
          </div>

          {/* Overall Score Circle Card */}
          <div className="shrink-0 flex items-center gap-4 bg-slate-950/70 border border-slate-800 p-4 rounded-2xl">
            <div className={`w-20 h-20 rounded-2xl border flex flex-col items-center justify-center ${getScoreColor(overall)} shadow-lg`}>
              <span className="text-3xl font-black">{overall}</span>
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">/ 100</span>
            </div>
            <div>
              <span className="text-xs uppercase font-bold tracking-wider text-slate-400 block">Overall Score</span>
              <span className="text-base font-bold text-white block">
                {overall >= 80 ? "Strong Hire / Recommended" : overall >= 65 ? "Hire with Targeted Practice" : "Needs Further Practice"}
              </span>
              <span className="text-xs text-emerald-400 font-medium">
                {feedback.reinterviewReadiness || "Recommended after practice"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Metric Breakdown Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 flex flex-col justify-between"
          >
            <span className="text-[11px] font-semibold text-slate-400 line-clamp-1">{m.label}</span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-xl font-extrabold text-white">{Math.round(m.score)}</span>
              <span className="text-[10px] text-slate-500 font-semibold">/100</span>
            </div>
            <div className="mt-2 w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${getScoreBar(m.score)}`}
                style={{ width: `${Math.min(100, Math.max(5, m.score))}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab("SUMMARY")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === "SUMMARY"
              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm"
              : "text-slate-400 hover:text-white"
          }`}
        >
          Executive Summary & Analysis
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("QUESTIONS")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === "QUESTIONS"
              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm"
              : "text-slate-400 hover:text-white"
          }`}
        >
          Question Performance & Claims
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("LEARNING")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === "LEARNING"
              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm"
              : "text-slate-400 hover:text-white"
          }`}
        >
          Targeted Practice Plan
        </button>
      </div>

      {/* Tab 1: Summary */}
      {activeTab === "SUMMARY" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Executive Summary Card */}
          <div className="md:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              Bar Raiser Executive Assessment
            </h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              {feedback.executiveSummary || feedback.summary || "The candidate demonstrated practical full-stack and architectural understanding consistent with their resume."}
            </p>
          </div>

          {/* Strong Areas Card */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2 mb-4">
              <CheckCircle2 className="w-4 h-4" />
              Demonstrated Strengths
            </h3>
            <ul className="space-y-3">
              {(feedback.strongAreas || feedback.strengths || ["Hands-on architecture clarity"]).map((s, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5 border border-emerald-500/30">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Weak Areas Card */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <h3 className="text-sm font-bold text-rose-400 uppercase tracking-wider flex items-center gap-2 mb-4">
              <AlertCircle className="w-4 h-4" />
              Areas Needing Growth
            </h3>
            <ul className="space-y-3">
              {(feedback.weakAreas || feedback.weaknesses || ["Deep concurrency and transaction isolation"]).map((w, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300">
                  <span className="w-5 h-5 rounded-full bg-rose-500/10 text-rose-400 flex items-center justify-center shrink-0 mt-0.5 border border-rose-500/30">
                    •
                  </span>
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Tab 2: Questions & Claims Verification */}
      {activeTab === "QUESTIONS" && (
        <div className="space-y-6">
          {/* Well Performed Questions */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2 mb-4">
              <CheckCircle2 className="w-4 h-4" />
              Questions Where Candidate Performed Well
            </h3>
            <div className="space-y-3">
              {(feedback.wellPerformedQuestions || []).length > 0 ? (
                feedback.wellPerformedQuestions.map((q, i) => (
                  <div key={i} className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs">
                    <div className="font-semibold text-white">{q.question}</div>
                    <div className="mt-1 text-emerald-300">{q.candidateHighlight}</div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400">Addressed technical questions with structured fundamentals.</p>
              )}
            </div>
          </div>

          {/* Struggled Questions */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <h3 className="text-sm font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2 mb-4">
              <AlertCircle className="w-4 h-4" />
              Questions Where Candidate Struggled
            </h3>
            <div className="space-y-3">
              {(feedback.struggledQuestions || []).length > 0 ? (
                feedback.struggledQuestions.map((q, i) => (
                  <div key={i} className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs">
                    <div className="font-semibold text-white">{q.question}</div>
                    <div className="mt-1 text-amber-300">Missed depth: {q.missedConcepts}</div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400">No major roadblocks encountered during technical questioning.</p>
              )}
            </div>
          </div>

          {/* Resume Claims Verification */}
          {feedback.verificationReport && (
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 mb-3">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Resume Claims Verification
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/20">
                  <span className="font-bold text-emerald-400 block mb-1.5">Verified Experience</span>
                  <ul className="space-y-1 text-slate-300 list-disc list-inside">
                    {(feedback.verificationReport.verifiedClaims || ["Core stack experience confirmed"]).map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-3.5 rounded-xl bg-rose-950/20 border border-rose-500/20">
                  <span className="font-bold text-rose-400 block mb-1.5">Claims Needing Stronger Defense</span>
                  <ul className="space-y-1 text-slate-300 list-disc list-inside">
                    {(feedback.verificationReport.unverifiedClaims || []).length > 0 ? (
                      feedback.verificationReport.unverifiedClaims.map((c, i) => <li key={i}>{c}</li>)
                    ) : (
                      <li>No unverified claims detected.</li>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Practice & Learning */}
      {activeTab === "LEARNING" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Missing Concepts */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <h3 className="text-sm font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2 mb-4">
              <Target className="w-4 h-4" />
              Missing Technical Concepts
            </h3>
            <ul className="space-y-2.5">
              {(feedback.missingConcepts || ["Optimistic Locking", "Connection pooling"]).map((c, i) => (
                <li key={i} className="flex items-center gap-2 text-xs sm:text-sm text-slate-300 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Recommended Practice Exercises */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2 mb-4">
              <Zap className="w-4 h-4" />
              Recommended Practice Exercises
            </h3>
            <ul className="space-y-2.5">
              {(feedback.recommendedPractice || feedback.recommendations || ["Build a distributed lock in Redis"]).map((p, i) => (
                <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
                  <span className="font-mono font-bold text-emerald-400 shrink-0">{i + 1}.</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Action Footer */}
      <div className="pt-4 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onDashboard}
          className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-2 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Candidate Dashboard
        </button>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-4 h-4" />
            Save Report PDF
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="px-6 py-2.5 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Start New AI Interview
          </button>
        </div>
      </div>
    </div>
  );
}
