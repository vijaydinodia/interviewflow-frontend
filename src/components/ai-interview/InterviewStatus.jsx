"use client";

import React from "react";
import { Sparkles, Mic, Brain, Loader2 } from "lucide-react";

/**
 * InterviewStatus
 * Minimal, clean center area component between/below the two 1:1 video panels.
 * Keeps the center visually uncluttered while clearly showing:
 * - Current question number & topic
 * - Live Interview State (AI Speaking, Listening, Thinking, Processing)
 * - Subtle speaking/listening indicator
 */
export default function InterviewStatus({
  state = "LISTENING", // "AI_SPEAKING" | "WAITING_FOR_CANDIDATE" | "CANDIDATE_SPEAKING" | "THINKING" | "PROCESSING" | "IDLE"
  currentQuestionNumber = 4,
  totalQuestions = 10,
  currentTopic = "Technical Architecture",
  activeProjectName = "",
}) {
  const isAISpeaking =
    state === "AI_SPEAKING" ||
    state === "SPEAKING" ||
    state === "INTRODUCTION" ||
    state === "ASKING_QUESTION";
  const isCandidateSpeaking = state === "CANDIDATE_SPEAKING";
  const isThinking = state === "THINKING";
  const isProcessing = state === "PROCESSING" || state === "EVALUATING";

  return (
    <div className="flex flex-col items-center justify-center text-center gap-2 py-2 select-none">
      {/* ── Active Status Indicator Pill ── */}
      <div className="flex items-center gap-2">
        {isAISpeaking && (
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-200 text-xs font-semibold shadow-[0_0_15px_rgba(168,85,247,0.2)]">
            <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping" />
            <span>AI is speaking...</span>
          </div>
        )}

        {isCandidateSpeaking && (
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 text-xs font-semibold shadow-[0_0_15px_rgba(16,185,129,0.2)]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Listening to your answer...</span>
          </div>
        )}

        {isThinking && (
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-200 text-xs font-semibold">
            <Brain className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span>Thinking...</span>
          </div>
        )}

        {isProcessing && (
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-200 text-xs font-semibold">
            <Loader2 className="w-3.5 h-3.5 text-indigo-400 animate-spin" />
            <span>Analyzing response...</span>
          </div>
        )}

        {!isAISpeaking && !isCandidateSpeaking && !isThinking && !isProcessing && (
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300 text-xs font-semibold">
            <Mic className="w-3 h-3 text-cyan-400" />
            <span>Ready for your answer</span>
          </div>
        )}
      </div>

      {/* ── Active Topic & Context ── */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold text-white tracking-tight">
          {currentTopic || "System Architecture Deep Dive"}
        </span>
        {activeProjectName && (
          <>
            <span className="text-slate-600">•</span>
            <span className="text-xs font-medium text-purple-300">
              Project: {activeProjectName}
            </span>
          </>
        )}
      </div>
    </div>
  );
}
