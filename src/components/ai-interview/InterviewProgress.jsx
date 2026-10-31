"use client";

import React from "react";
import { Zap, Target, Sparkles } from "lucide-react";

export default function InterviewProgress({
  currentQuestionNumber = 1,
  totalQuestions = 5,
  difficulty = "medium",
  technology = "Node.js",
  topic = "Event Loop",
}) {
  const diffColors = {
    easy: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    medium: "bg-amber-500/10 text-amber-400 border-amber-500/30",
    hard: "bg-rose-500/10 text-rose-400 border-rose-500/30",
  };

  const activeColor = diffColors[difficulty.toLowerCase()] || diffColors.medium;

  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-4">
      {/* Question counter pill */}
      <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/90 border border-slate-700/60 text-xs font-semibold text-slate-200 shadow-sm">
        <Target className="w-3.5 h-3.5 text-cyan-400" />
        <span>Question</span>
        <span className="text-cyan-400 font-bold">{currentQuestionNumber}</span>
        <span className="text-slate-500">/</span>
        <span className="text-slate-400">{totalQuestions}</span>
      </div>

      {/* Adaptive Difficulty Badge */}
      <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${activeColor}`}>
        <Zap className="w-3 h-3" />
        <span>{difficulty}</span>
      </div>

      {/* Technology & Topic Tag */}
      <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 text-xs font-medium">
        <Sparkles className="w-3 h-3 text-indigo-400" />
        <span className="font-semibold">{technology}</span>
        <span className="text-indigo-400/60">•</span>
        <span className="text-slate-300 truncate max-w-[140px]">{topic}</span>
      </div>

      {/* Dot progression indicators */}
      <div className="hidden lg:flex items-center gap-1">
        {Array.from({ length: totalQuestions }).map((_, idx) => {
          const num = idx + 1;
          const isDone = num < currentQuestionNumber;
          const isCurrent = num === currentQuestionNumber;
          return (
            <span
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                isCurrent
                  ? "w-6 bg-cyan-400 shadow-sm shadow-cyan-500/50"
                  : isDone
                  ? "w-2.5 bg-emerald-400"
                  : "w-2.5 bg-slate-700"
              }`}
              title={`Question ${num}`}
            />
          );
        })}
      </div>
    </div>
  );
}
