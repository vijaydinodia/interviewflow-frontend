"use client";

import React, { useEffect, useRef, useState } from "react";
import { MessageSquare, Copy, Check, User } from "lucide-react";
import AudioWaveform from "./AudioWaveform";

/**
 * InterviewTranscript
 * Conversation transcript matching reference UI design:
 * - Header: [MessageSquare] Conversation with copy button
 * - AI messages: AI Interviewer title in purple, sleek dark bubble, animated purple wave beside it
 * - Candidate messages: You title in white, sleek dark bubble, animated green wave + Listening to your answer... beside it
 */
export default function InterviewTranscript({
  messages = [],
  interimTranscript = "",
  isCandidateSpeaking = false,
  isAISpeaking = false,
  interviewerAvatar = "/avatars/female_interviewer_hd.jpg",
  interviewerName = "AI Interviewer",
  candidateName = "You",
  audioAnalyser = null,
}) {
  const scrollRef = useRef(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, interimTranscript]);

  const handleCopyConversation = () => {
    if (!messages.length) return;
    const text = messages
      .map((m) => `${m.role === "interviewer" || m.role === "ai" ? "AI Interviewer" : candidateName} (${m.timestamp || ""}):\n${m.content}`)
      .join("\n\n");
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full flex flex-col rounded-2xl bg-[#0f121d] border border-slate-800/80 p-4 sm:p-5 shadow-xl backdrop-blur-md">
      {/* ── Header: [MessageSquare] Conversation & Copy Button ── */}
      <div className="flex items-center justify-between pb-3.5 mb-2 border-b border-slate-800/60">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-slate-300" />
          <h3 className="text-sm font-bold text-white tracking-tight">Conversation</h3>
        </div>
        <button
          type="button"
          onClick={handleCopyConversation}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
          title="Copy Conversation"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>

      {/* ── Messages Stream ── */}
      <div
        ref={scrollRef}
        className="flex flex-col gap-5 max-h-[340px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-800 select-text"
      >
        {messages.map((msg, index) => {
          const isAI = msg.role === "interviewer" || msg.role === "ai";
          const isLastMessage = index === messages.length - 1;
          const isCurrentlySpeakingAI = isAI && isLastMessage && isAISpeaking;

          return (
            <div key={index} className="flex items-start gap-3">
              {/* Left Round Avatar */}
              <div className="shrink-0 mt-1">
                {isAI ? (
                  <img
                    src={interviewerAvatar}
                    alt={interviewerName}
                    className="w-9 h-9 rounded-full object-cover border border-purple-500/40 shadow-md"
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-slate-800 border border-emerald-500/40 flex items-center justify-center text-slate-300 font-bold text-xs shadow-md">
                    <User className="w-4 h-4 text-slate-300" />
                  </div>
                )}
              </div>

              {/* Message Content & Waveform Container */}
              <div className="flex-1 flex flex-col gap-1.5">
                {/* Meta Name + Timestamp */}
                <div className="flex items-center gap-2.5 text-xs">
                  <span className={`font-semibold ${isAI ? "text-purple-400" : "text-white"}`}>
                    {isAI ? "AI Interviewer" : candidateName}
                  </span>
                  <span className="text-slate-500 text-[11px]">
                    {msg.timestamp || "12:41 PM"}
                  </span>
                </div>

                {/* Bubble & Waveform Row */}
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-[#161a29] border border-slate-800/80 p-3.5 sm:p-4 text-slate-200 text-xs sm:text-sm leading-relaxed max-w-2xl shadow-md">
                    <p className="whitespace-pre-line">{msg.content}</p>

                    {/* Evaluation Score Pill if present */}
                    {msg.evaluation && (
                      <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex items-center gap-2 text-[11px]">
                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 font-semibold border border-emerald-500/30">
                          Score: {msg.evaluation.score}%
                        </span>
                      </div>
                    )}
                  </div>

                  {/* If AI is speaking this message, show purple audio waveform */}
                  {isCurrentlySpeakingAI && (
                    <div className="hidden sm:flex items-center">
                      <AudioWaveform
                        isActive={true}
                        isCandidate={false}
                        barCount={16}
                        height={24}
                        color="purple"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* ── Active Candidate Answering Stream ── */}
        {(interimTranscript || isCandidateSpeaking) && (
          <div className="flex items-start gap-3 animate-in fade-in">
            {/* Candidate Avatar */}
            <div className="shrink-0 mt-1">
              <div className="w-9 h-9 rounded-full bg-slate-800 border border-emerald-500/40 flex items-center justify-center text-slate-300 font-bold text-xs shadow-md">
                <User className="w-4 h-4 text-slate-300" />
              </div>
            </div>

            {/* Candidate Active Answer Bubble & Waveform */}
            <div className="flex-1 flex flex-col gap-1.5">
              <div className="flex items-center gap-2.5 text-xs">
                <span className="font-semibold text-white">{candidateName}</span>
                <span className="text-slate-500 text-[11px]">Now</span>
              </div>

              <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap">
                <div className="rounded-2xl bg-[#161a29] border border-slate-800/80 p-3.5 sm:p-4 text-slate-200 text-xs sm:text-sm leading-relaxed max-w-2xl shadow-md flex items-center gap-1">
                  <span>{interimTranscript || "..."}</span>
                  <span className="w-0.5 h-4 bg-purple-400 animate-pulse inline-block" />
                </div>

                {/* Green Waveform + Listening to your answer indicator */}
                <div className="flex items-center gap-2">
                  <AudioWaveform
                    analyser={audioAnalyser}
                    isActive={true}
                    isCandidate={true}
                    barCount={14}
                    height={20}
                    color="emerald"
                  />
                  <span className="text-xs text-emerald-400 font-medium whitespace-nowrap flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    <span>Listening to your answer...</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
