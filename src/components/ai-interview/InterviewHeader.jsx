"use client";

import React from "react";
import { Sparkles } from "lucide-react";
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
  isDark = true,
}) {
  const formattedQNum = String(questionNumber).padStart(2, "0");
  const formattedTotal = String(totalQuestions).padStart(2, "0");

  return (
    <header
      className={`w-full flex items-center justify-between px-5 sm:px-7 py-3 rounded-2xl border backdrop-blur-xl select-none transition-colors ${
        isDark
          ? "bg-zinc-950 border-white/10 text-zinc-50 shadow-lg"
          : "bg-white border-zinc-200 text-zinc-950 shadow-sm"
      }`}
    >
      {/* ── Left: Brand & Interview Type ── */}
      <div className="flex items-center gap-3">
        <div
          className={`w-8 h-8 rounded-xl flex items-center justify-center ${
            isDark ? "bg-white text-black" : "bg-zinc-950 text-white"
          }`}
        >
          <Sparkles className="w-4 h-4" />
        </div>
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-base tracking-tight leading-none">
              Interview<span className={isDark ? "text-zinc-400" : "text-zinc-500"}>Flow</span>
            </span>
            <span className={`hidden sm:inline-block ${isDark ? "text-zinc-600" : "text-zinc-300"}`}>•</span>
            <span className={`hidden sm:inline-block text-xs font-semibold tracking-wide ${isDark ? "text-zinc-300" : "text-zinc-600"}`}>
              {interviewTopic}
            </span>
          </div>
          <span className={`sm:hidden text-[10px] font-medium mt-0.5 ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
            {interviewTopic}
          </span>
        </div>
      </div>

      {/* ── Center / Right: Question Counter, Timer, Connected Badge ── */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Question Counter */}
        <div
          className={`flex items-center gap-2 border px-3 py-1.5 rounded-xl ${
            isDark ? "bg-zinc-900 border-white/10" : "bg-zinc-100 border-zinc-200"
          }`}
        >
          <span className={`text-xs font-semibold ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
            Question{" "}
            <span className={`font-bold font-mono ${isDark ? "text-white" : "text-zinc-950"}`}>
              Q{formattedQNum}
            </span>
            <span className={`mx-1 ${isDark ? "text-zinc-600" : "text-zinc-400"}`}>/</span>
            <span className={`font-mono ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>{formattedTotal}</span>
          </span>
          {/* Mini progress dots */}
          <div className="hidden md:flex items-center gap-1 ml-1.5">
            {Array.from({ length: Math.min(totalQuestions, 10) }).map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all ${
                  idx < questionNumber
                    ? isDark
                      ? "w-3 bg-white"
                      : "w-3 bg-zinc-950"
                    : isDark
                    ? "w-1.5 bg-zinc-700"
                    : "w-1.5 bg-zinc-300"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Small Timer */}
        <div
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono font-medium ${
            isDark
              ? "bg-zinc-900 border-white/10 text-zinc-200"
              : "bg-zinc-100 border-zinc-200 text-zinc-900"
          }`}
        >
          <InterviewTimer
            isRunning={isTimerRunning}
            className={isDark ? "!text-zinc-200" : "!text-zinc-900"}
          />
        </div>

        {/* Connected Indicator (semantic status dot) */}
        <div
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold ${
            isDark
              ? "bg-zinc-900 border-white/10 text-zinc-200"
              : "bg-zinc-100 border-zinc-200 text-zinc-800"
          }`}
        >
          <span className="relative flex h-2 w-2">
            {isConnected ? (
              <>
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </>
            ) : (
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
            )}
          </span>
          <span className="hidden sm:inline">{isConnected ? "Connected" : "Reconnecting"}</span>
        </div>
      </div>
    </header>
  );
}
