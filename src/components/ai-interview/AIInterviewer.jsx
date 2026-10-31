"use client";

import React from "react";
import { Volume2, VolumeX, Sparkles } from "lucide-react";
import AudioWaveform from "./AudioWaveform";
import AIInterviewerAvatar from "./AIInterviewerAvatar";

/**
 * AIInterviewer
 * High-definition video conference card matching reference UI design:
 * - 16:9 aspect ratio with rounded-2xl corners
 * - Glowing purple border when speaking
 * - Bottom-left floating glass pill with [Sparkles] AI Interviewer + animated purple waveform
 * - Below card: ● AI is speaking... (purple dot)
 */
export default function AIInterviewer({
  avatarSrc = "/avatars/female_interviewer_hd.jpg",
  interviewerName = "AI Interviewer",
  interviewerTitle = "Senior AI Technical Interviewer",
  state = "LISTENING", // "IDLE" | "INTRODUCING" | "SPEAKING" | "LISTENING" | "THINKING" | "EVALUATING" | "FINISHED"
  currentSubtitle = "",
  currentQuestion = null,
  isSpeakerMuted = false,
  speechCharIndex = 0,
  audioAnalyser = null,
  onToggleSpeaker = null,
  compact = false,
  className = "",
}) {
  const isSpeaking =
    state === "SPEAKING" ||
    state === "ASKING_QUESTION" ||
    state === "INTRODUCTION" ||
    state === "INTRODUCING";
  const isEvaluating =
    state === "EVALUATING" || state === "THINKING" || state === "PROCESSING";

  return (
    <div className="w-full flex flex-col gap-2 select-none">
      {/* ── Main Interviewer Video Card ── */}
      <div
        className={`relative w-full aspect-video rounded-2xl overflow-hidden bg-[#0c0f17] border transition-all duration-300 shadow-2xl flex items-center justify-center group ${
          isSpeaking
            ? "border-purple-500/90 ring-2 ring-purple-500/30 shadow-[0_0_30px_rgba(168,85,247,0.25)]"
            : isEvaluating
            ? "border-amber-500/70 ring-1 ring-amber-500/20"
            : "border-slate-800/80 hover:border-slate-700/80"
        } ${className}`}
      >
        {/* Ambient Glow */}
        <div
          className={`absolute inset-0 transition-opacity duration-700 pointer-events-none ${
            isSpeaking
              ? "bg-gradient-to-t from-purple-950/40 via-transparent to-transparent opacity-80"
              : "opacity-0"
          }`}
        />

        {/* High-Definition Lip-Syncing Female Avatar */}
        <AIInterviewerAvatar
          imageSrc={avatarSrc}
          state={state}
          isSpeaking={isSpeaking}
          spokenText={currentSubtitle}
          speechCharIndex={speechCharIndex}
          audioAnalyser={audioAnalyser}
          interviewerName={interviewerName}
        />

        {/* Top Right Speaker Mute Toggle (Discreet Glass Pill) */}
        {onToggleSpeaker && (
          <div className="absolute top-3 right-3 z-20">
            <button
              type="button"
              onClick={onToggleSpeaker}
              className="p-1.5 rounded-xl bg-slate-950/70 border border-slate-800 text-slate-300 hover:text-white backdrop-blur-md transition-colors shadow-md"
              title={isSpeakerMuted ? "Unmute Voice" : "Mute Voice"}
            >
              {isSpeakerMuted ? (
                <VolumeX className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-slate-300" />
              )}
            </button>
          </div>
        )}

        {/* Subtitles Overlay Banner */}
        {currentSubtitle && (
          <div className="absolute top-3 inset-x-4 z-20 pointer-events-none">
            <div className="max-w-md mx-auto px-3 py-1.5 rounded-xl bg-slate-950/90 border border-purple-500/40 text-slate-200 text-xs text-center backdrop-blur-md shadow-2xl leading-snug line-clamp-2">
              <span className="text-purple-400 font-bold mr-1">Sarah:</span>
              <span>"{currentSubtitle}"</span>
            </div>
          </div>
        )}

        {/* Bottom Left Pill: [Sparkles] AI Interviewer + Purple Audio Waveform */}
        <div className="absolute bottom-3 left-3 flex items-center gap-2.5 z-20">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/85 border border-slate-800/90 text-white font-medium text-xs backdrop-blur-md shadow-xl">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span className="tracking-tight text-white font-semibold">{interviewerName}</span>
          </div>

          {/* Animated Purple Waveform Bars directly beside pill */}
          <div className="h-6 flex items-center">
            <AudioWaveform
              isActive={isSpeaking}
              isCandidate={false}
              barCount={14}
              height={18}
              color="purple"
            />
          </div>
        </div>
      </div>

      {/* ── Status Label Directly Below Interviewer Card ── */}
      <div className="flex items-center gap-2 px-1 text-xs">
        <span
          className={`w-2 h-2 rounded-full ${
            isSpeaking
              ? "bg-purple-500 animate-pulse shadow-[0_0_8px_rgba(168,85,247,0.8)]"
              : isEvaluating
              ? "bg-amber-400 animate-pulse"
              : "bg-slate-500"
          }`}
        />
        <span
          className={`font-medium ${
            isSpeaking
              ? "text-purple-300"
              : isEvaluating
              ? "text-amber-300"
              : "text-slate-400"
          }`}
        >
          {isSpeaking
            ? "AI is speaking..."
            : isEvaluating
            ? "AI is thinking..."
            : "AI is listening..."}
        </span>
      </div>
    </div>
  );
}
