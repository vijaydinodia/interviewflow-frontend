"use client";

import React from "react";
import { Sparkles, Wifi } from "lucide-react";
import InterviewTimer from "./InterviewTimer";

/**
 * InterviewHeader
 * Clean, minimal header matching the 16:9 desktop interview workspace specification:
 * Left: InterviewFlow • Technical Interview
 * Center/Right: Question 04 / 10 • 12:42 • ● Connected
 */
export default function InterviewHeader({
  questionNumber = 1,
  totalQuestions = 10,
  interviewTopic = "Technical Interview",
  isConnected = true,
  isTimerRunning = true,
}) {
  const formattedQNum = String(questionNumber).padStart(2, "0");
  const formattedTotal = String(totalQuestions).padStart(2, "0");

  return (
    <header className="w-full flex items-center justify-between px-5 sm:px-7 py-3 rounded-2xl bg-[#0d111a]/90 border border-slate-800/80 backdrop-blur-xl shadow-lg select-none">
      {/* ── Left: Brand & Interview Type ── */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-600/30">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-white text-base tracking-tight leading-none">
              Interview<span className="text-purple-400">Flow</span>
            </span>
            <span className="hidden sm:inline-block text-slate-600">•</span>
            <span className="hidden sm:inline-block text-xs font-semibold text-purple-300/90 tracking-wide">
              {interviewTopic}
            </span>
          </div>
          <span className="sm:hidden text-[10px] text-purple-300/80 font-medium mt-0.5">
            {interviewTopic}
          </span>
        </div>
      </div>

      {/* ── Center / Right: Question Counter, Timer, Connected Badge ── */}
      <div className="flex items-center gap-3 sm:gap-5">
        {/* Question Counter */}
        <div className="flex items-center gap-2 bg-[#121724] border border-slate-800/90 px-3 py-1.5 rounded-xl">
          <span className="text-xs font-semibold text-slate-400">
            Question{" "}
            <span className="text-purple-400 font-bold font-mono">
              Q{formattedQNum}
            </span>
            <span className="text-slate-600 mx-1">/</span>
            <span className="text-slate-300 font-mono">{formattedTotal}</span>
          </span>
          {/* Mini progress dots */}
          <div className="hidden md:flex items-center gap-1 ml-1.5">
            {Array.from({ length: Math.min(totalQuestions, 10) }).map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all ${
                  idx < questionNumber
                    ? "w-3 bg-purple-500 shadow-[0_0_6px_rgba(168,85,247,0.7)]"
                    : "w-1.5 bg-slate-700"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Small Timer */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#121724] border border-slate-800/90 text-slate-200 text-xs font-mono font-medium shadow-inner">
          <InterviewTimer isRunning={isTimerRunning} />
        </div>

        {/* Connected Indicator */}
        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <span className="hidden sm:inline">Connected</span>
        </div>
      </div>
    </header>
  );
}
