"use client";

import React, { useEffect, useRef } from "react";
import { MessageSquare, User } from "lucide-react";

/**
 * ConversationPanel
 * Live conversation transcript panel:
 * - Auto-scrolls to latest message
 * - Visually distinct AI Interviewer vs You cards
 * - Shows timestamps
 * - Shows live transcription while candidate speaks
 * - Highlights the active speaker
 * - Compact with internal scroll so it never creates infinite page height
 */
export default function ConversationPanel({
  messages = [],
  interimTranscript = "",
  candidateSpeechText = "",
  isCandidateSpeaking = false,
  isAISpeaking = false,
  interviewerName = "AI Interviewer",
  candidateName = "You",
  interviewerAvatar = "/avatars/female_interviewer_hd.jpg",
  isDark = true,
  className = "",
}) {
  const scrollRef = useRef(null);

  // Auto-scroll to bottom whenever messages or live interim transcription updates
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, interimTranscript, candidateSpeechText]);

  return (
    <div
      className={`w-full h-full rounded-2xl border backdrop-blur-xl flex flex-col overflow-hidden select-none transition-colors ${
        isDark
          ? "bg-zinc-950 border-white/10 text-zinc-50 shadow-xl"
          : "bg-white border-zinc-200 text-zinc-950 shadow-sm"
      } ${className}`}
    >
      {/* ── Section Title Bar ── */}
      <div
        className={`flex items-center justify-between px-5 sm:px-6 py-3 border-b ${
          isDark
            ? "border-white/10 bg-zinc-900/60"
            : "border-zinc-200 bg-zinc-50"
        }`}
      >
        <div className="flex items-center gap-2">
          <MessageSquare className={`w-4 h-4 ${isDark ? "text-zinc-200" : "text-zinc-800"}`} />
          <h2 className="text-xs sm:text-sm font-bold tracking-tight uppercase">
            Conversation
          </h2>
        </div>

        {/* Active Speaker Status */}
        <div className="flex items-center gap-2 text-xs">
          {isAISpeaking ? (
            <span
              className={`flex items-center gap-1.5 font-semibold border px-2.5 py-0.5 rounded-full ${
                isDark
                  ? "bg-zinc-900 border-white/15 text-zinc-200"
                  : "bg-zinc-100 border-zinc-200 text-zinc-800"
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${isDark ? "bg-white" : "bg-zinc-950"}`} />
              Sarah is speaking
            </span>
          ) : isCandidateSpeaking ? (
            <span
              className={`flex items-center gap-1.5 font-semibold border px-2.5 py-0.5 rounded-full ${
                isDark
                  ? "bg-zinc-900 border-white/15 text-zinc-200"
                  : "bg-zinc-100 border-zinc-200 text-zinc-800"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Listening to you...
            </span>
          ) : (
            <span className={`text-[11px] font-medium ${isDark ? "text-zinc-500" : "text-zinc-500"}`}>
              Live Transcript Active
            </span>
          )}
        </div>
      </div>

      {/* ── Scrollable Messages Container ── */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 p-4 space-y-3 overflow-y-auto scroll-smooth"
        style={{
          scrollbarWidth: "thin",
          scrollbarColor: isDark ? "#3f3f46 transparent" : "#d4d4d8 transparent",
        }}
      >
        {messages.length === 0 && !candidateSpeechText && !interimTranscript && (
          <div className={`py-6 text-center text-xs ${isDark ? "text-zinc-500" : "text-zinc-400"}`}>
            Interview conversation will appear here in real-time...
          </div>
        )}

        {messages.map((msg, idx) => {
          const isAI = msg.role === "interviewer" || msg.role === "assistant";
          return (
            <div
              key={idx}
              className={`flex items-start gap-3 p-3.5 rounded-2xl border transition-all ${
                isAI
                  ? isDark
                    ? "bg-zinc-900/80 border-white/10 text-zinc-100"
                    : "bg-zinc-50 border-zinc-200 text-zinc-900"
                  : isDark
                  ? "bg-zinc-900 border-white/20 text-zinc-50 ml-4 sm:ml-8"
                  : "bg-white border-zinc-300 text-zinc-950 ml-4 sm:ml-8 shadow-xs"
              }`}
            >
              {/* Avatar Icon */}
              <div
                className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 overflow-hidden border ${
                  isAI
                    ? isDark
                      ? "bg-zinc-800 border-white/15 text-zinc-200"
                      : "bg-zinc-100 border-zinc-200 text-zinc-800"
                    : isDark
                    ? "bg-white border-white text-black"
                    : "bg-zinc-950 border-zinc-950 text-white"
                }`}
              >
                {isAI ? (
                  <img
                    src={interviewerAvatar}
                    alt="AI"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                ) : (
                  <User className="w-4 h-4" />
                )}
              </div>

              {/* Message Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span
                    className={`text-xs font-bold ${
                      isDark ? "text-white" : "text-zinc-950"
                    }`}
                  >
                    {isAI ? interviewerName : candidateName}
                  </span>
                  {msg.timestamp && (
                    <span className={`text-[10px] font-mono ${isDark ? "text-zinc-500" : "text-zinc-400"}`}>
                      {msg.timestamp}
                    </span>
                  )}
                </div>

                <p className={`text-xs sm:text-sm leading-relaxed font-sans whitespace-pre-line ${isDark ? "text-zinc-200" : "text-zinc-800"}`}>
                  {msg.content || msg.text}
                </p>
              </div>
            </div>
          );
        })}

        {/* ── Live Transcription while Candidate Speaks ── */}
        {(candidateSpeechText || interimTranscript) && (
          <div
            className={`flex items-start gap-3 p-3.5 rounded-2xl border ml-4 sm:ml-8 animate-in fade-in duration-150 ${
              isDark
                ? "bg-zinc-900 border-white/25 text-zinc-100"
                : "bg-zinc-50 border-zinc-400 text-zinc-950"
            }`}
          >
            <div
              className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                isDark ? "bg-white text-black" : "bg-zinc-950 text-white"
              }`}
            >
              <User className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className={`text-xs font-bold flex items-center gap-1.5 ${isDark ? "text-white" : "text-zinc-950"}`}>
                  <span>{candidateName}</span>
                  <span className={`text-[10px] font-normal animate-pulse ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
                    (transcribing live...)
                  </span>
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              </div>
              <p className={`text-xs sm:text-sm leading-relaxed font-sans ${isDark ? "text-zinc-100" : "text-zinc-900"}`}>
                {candidateSpeechText}
                <span className={`italic ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>{interimTranscript}</span>
                <span className={`inline-block w-1 h-3.5 ml-1 animate-pulse align-middle ${isDark ? "bg-white" : "bg-zinc-950"}`} />
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
