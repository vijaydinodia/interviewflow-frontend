"use client";

import React, { useEffect, useRef } from "react";
import { MessageSquare, Sparkles, User, Mic } from "lucide-react";

/**
 * ConversationPanel
 * Wide horizontal conversation section placed below the two 1:1 video panels:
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
      className={`w-full rounded-2xl sm:rounded-3xl bg-[#0b0e17]/95 border border-slate-800/80 shadow-2xl backdrop-blur-xl flex flex-col overflow-hidden select-none ${className}`}
    >
      {/* ── Section Title Bar ── */}
      <div className="flex items-center justify-between px-5 sm:px-6 py-3 border-b border-slate-800/80 bg-[#0d111a]/70">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-purple-400" />
          <h2 className="text-xs sm:text-sm font-bold text-white tracking-tight uppercase">
            Conversation
          </h2>
        </div>

        {/* Active Speaker Status */}
        <div className="flex items-center gap-2 text-xs">
          {isAISpeaking ? (
            <span className="flex items-center gap-1.5 text-purple-300 font-semibold bg-purple-500/10 border border-purple-500/20 px-2.5 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
              Sarah is speaking
            </span>
          ) : isCandidateSpeaking ? (
            <span className="flex items-center gap-1.5 text-emerald-300 font-semibold bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Listening to you...
            </span>
          ) : (
            <span className="text-slate-500 text-[11px] font-medium">
              Live Transcript Active
            </span>
          )}
        </div>
      </div>

      {/* ── Scrollable Messages Container ── */}
      <div
        ref={scrollRef}
        className="p-4 sm:p-5 space-y-3.5 overflow-y-auto max-h-[220px] sm:max-h-[260px] scroll-smooth"
        style={{ scrollbarWidth: "thin", scrollbarColor: "#334155 transparent" }}
      >
        {messages.length === 0 && !candidateSpeechText && !interimTranscript && (
          <div className="py-6 text-center text-slate-500 text-xs">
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
                  ? "bg-[#101422]/90 border-purple-500/20 text-slate-200"
                  : "bg-[#09151c]/90 border-emerald-500/20 text-slate-200 ml-4 sm:ml-8"
              }`}
            >
              {/* Avatar Icon */}
              <div
                className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 overflow-hidden ${
                  isAI
                    ? "bg-purple-600/20 border border-purple-500/40 text-purple-300 shadow-md shadow-purple-600/10"
                    : "bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 shadow-md shadow-emerald-600/10"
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
                  <User className="w-4 h-4 text-emerald-400" />
                )}
              </div>

              {/* Message Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span
                    className={`text-xs font-bold ${
                      isAI ? "text-purple-400" : "text-emerald-400"
                    }`}
                  >
                    {isAI ? interviewerName : candidateName}
                  </span>
                  {msg.timestamp && (
                    <span className="text-[10px] text-slate-500 font-mono">
                      {msg.timestamp}
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-sans whitespace-pre-line">
                  {msg.content || msg.text}
                </p>
              </div>
            </div>
          );
        })}

        {/* ── Live Transcription while Candidate Speaks ── */}
        {(candidateSpeechText || interimTranscript) && (
          <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 text-slate-200 ml-4 sm:ml-8 animate-in fade-in duration-150">
            <div className="w-7 h-7 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 flex items-center justify-center shrink-0 shadow-md">
              <User className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <span>{candidateName}</span>
                  <span className="text-[10px] text-emerald-300 font-normal animate-pulse">
                    (transcribing live...)
                  </span>
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              </div>
              <p className="text-xs sm:text-sm text-slate-100 leading-relaxed font-sans">
                {candidateSpeechText}
                <span className="text-emerald-300 italic">{interimTranscript}</span>
                <span className="inline-block w-1 h-3.5 ml-1 bg-emerald-400 animate-pulse align-middle" />
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ── Status Footer Pill ── */}
      <div className="px-5 py-2 border-t border-slate-800/80 bg-[#0a0d14]/60 flex items-center justify-between text-[11px] text-slate-500">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span>Speech Recognition &amp; Bar Raiser Logging Active</span>
        </div>
        <span>Auto-scroll enabled</span>
      </div>
    </div>
  );
}
