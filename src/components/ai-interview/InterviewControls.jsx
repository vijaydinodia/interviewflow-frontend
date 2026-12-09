"use client";

import React from "react";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
  MessageSquare,
  PhoneOff,
  CheckCircle,
} from "lucide-react";

/**
 * InterviewControls
 * Floating bottom action bar matching reference UI design:
 * - Centered dock with rounded pill buttons: Mute, Camera, Type Answer, Speaker, Submit Answer
 * - Prominent Red Pill button on the right: End Interview
 */
export default function InterviewControls({
  micMuted = false,
  cameraOff = false,
  speakerMuted = false,
  isCandidateSpeaking = false,
  isListening = false,
  isEvaluating = false,
  canFinishAnswer = false,
  onToggleMic,
  onToggleCamera,
  onToggleSpeaker,
  onFinishAnswer,
  onNextQuestion,
  onEndInterview,
  onToggleTextInput,
  isTextModeOpen = false,
  isDark = true,
}) {
  const neutralBtn = isDark
    ? "bg-zinc-950 border-white/15 text-zinc-200 hover:border-white/30 hover:bg-zinc-900"
    : "bg-white border-zinc-200 text-zinc-900 hover:border-zinc-400 hover:bg-zinc-100 shadow-xs";

  return (
    <div className="w-full flex flex-wrap items-center justify-center gap-2.5 py-1.5 shrink-0 select-none">
      {/* ── Mute Button ── */}
      <button
        type="button"
        onClick={onToggleMic}
        className={`h-10 px-3.5 rounded-xl flex items-center gap-2 border text-xs font-medium transition-all active:scale-95 cursor-pointer ${
          micMuted
            ? isDark
              ? "bg-red-500/15 border-red-500/40 text-red-300"
              : "bg-red-50 border-red-300 text-red-700"
            : neutralBtn
        }`}
        title={micMuted ? "Unmute Microphone" : "Mute Microphone"}
      >
        {micMuted ? <MicOff className="w-4 h-4 text-red-500" /> : <Mic className="w-4 h-4" />}
        <span>{micMuted ? "Unmute" : "Mute"}</span>
      </button>

      {/* ── Camera Button ── */}
      <button
        type="button"
        onClick={onToggleCamera}
        className={`h-10 px-3.5 rounded-xl flex items-center gap-2 border text-xs font-medium transition-all active:scale-95 cursor-pointer ${
          cameraOff
            ? isDark
              ? "bg-red-500/15 border-red-500/40 text-red-300"
              : "bg-red-50 border-red-300 text-red-700"
            : neutralBtn
        }`}
        title={cameraOff ? "Turn Camera On" : "Turn Camera Off"}
      >
        {cameraOff ? <VideoOff className="w-4 h-4 text-red-500" /> : <Video className="w-4 h-4" />}
        <span>Camera</span>
      </button>

      {/* ── Type Answer Button ── */}
      <button
        type="button"
        onClick={onToggleTextInput}
        className={`h-10 px-3.5 rounded-xl flex items-center gap-2 border text-xs font-medium transition-all active:scale-95 cursor-pointer ${
          isTextModeOpen
            ? isDark
              ? "bg-white border-white text-black font-semibold"
              : "bg-zinc-950 border-zinc-950 text-white font-semibold"
            : neutralBtn
        }`}
        title="Type your answer"
      >
        <MessageSquare className="w-4 h-4" />
        <span>Type Answer</span>
      </button>

      {/* ── Speaker Mute Button ── */}
      <button
        type="button"
        onClick={onToggleSpeaker}
        className={`h-10 px-3.5 rounded-xl flex items-center gap-2 border text-xs font-medium transition-all active:scale-95 cursor-pointer ${
          speakerMuted
            ? isDark
              ? "bg-amber-500/15 border-amber-500/40 text-amber-300"
              : "bg-amber-50 border-amber-300 text-amber-800"
            : neutralBtn
        }`}
        title={speakerMuted ? "Unmute AI Voice" : "Mute AI Voice"}
      >
        {speakerMuted ? <VolumeX className="w-4 h-4 text-amber-500" /> : <Volume2 className="w-4 h-4" />}
        <span>Speaker</span>
      </button>

      {/* ── Submit Answer Button (When candidate has spoken/typed) ── */}
      {canFinishAnswer && (
        <button
          type="button"
          onClick={onFinishAnswer}
          disabled={isEvaluating}
          className={`h-10 px-4 rounded-xl font-bold text-xs flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50 cursor-pointer ${
            isDark
              ? "bg-white hover:bg-zinc-200 text-black"
              : "bg-zinc-950 hover:bg-zinc-800 text-white"
          }`}
        >
          {isEvaluating ? (
            <>
              <span
                className={`w-3.5 h-3.5 border-2 border-t-transparent rounded-full animate-spin ${
                  isDark ? "border-black" : "border-white"
                }`}
              />
              <span>Evaluating...</span>
            </>
          ) : (
            <>
              <CheckCircle className="w-4 h-4" />
              <span>Submit Answer</span>
            </>
          )}
        </button>
      )}

      {/* ── End Interview Button (semantic red) ── */}
      <button
        type="button"
        onClick={onEndInterview}
        className="h-10 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-xs flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
        title="End Interview"
      >
        <PhoneOff className="w-4 h-4" />
        <span className="whitespace-nowrap">End Interview</span>
      </button>
    </div>
  );
}
