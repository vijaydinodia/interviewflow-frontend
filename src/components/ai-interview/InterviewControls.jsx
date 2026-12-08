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
  Settings,
  PhoneOff,
  CheckCircle,
} from "lucide-react";

/**
 * InterviewControls
 * Floating bottom action bar matching reference UI design:
 * - Centered dock with rounded dark pill buttons: Mute, Camera, Transcript, Speaker, Settings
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
}) {
  return (
    <div className="w-full flex flex-wrap items-center justify-center gap-2.5 py-1.5 shrink-0 select-none">
      {/* ── Mute Button ── */}
      <button
        type="button"
        onClick={onToggleMic}
        className={`h-10 px-3.5 rounded-xl flex items-center gap-2 border text-xs font-medium transition-all active:scale-95 cursor-pointer ${
          micMuted
            ? "bg-rose-500/20 border-rose-500/50 text-rose-300"
            : "bg-[#141824] border-slate-800/80 text-slate-200 hover:border-slate-700 hover:bg-[#1a2030]"
        }`}
        title={micMuted ? "Unmute Microphone" : "Mute Microphone"}
      >
        {micMuted ? <MicOff className="w-4 h-4 text-rose-400" /> : <Mic className="w-4 h-4" />}
        <span>{micMuted ? "Unmute" : "Mute"}</span>
      </button>

      {/* ── Camera Button ── */}
      <button
        type="button"
        onClick={onToggleCamera}
        className={`h-10 px-3.5 rounded-xl flex items-center gap-2 border text-xs font-medium transition-all active:scale-95 cursor-pointer ${
          cameraOff
            ? "bg-rose-500/20 border-rose-500/50 text-rose-300"
            : "bg-[#141824] border-slate-800/80 text-slate-200 hover:border-slate-700 hover:bg-[#1a2030]"
        }`}
        title={cameraOff ? "Turn Camera On" : "Turn Camera Off"}
      >
        {cameraOff ? <VideoOff className="w-4 h-4 text-rose-400" /> : <Video className="w-4 h-4" />}
        <span>Camera</span>
      </button>

      {/* ── Type Answer Button ── */}
      <button
        type="button"
        onClick={onToggleTextInput}
        className={`h-10 px-3.5 rounded-xl flex items-center gap-2 border text-xs font-medium transition-all active:scale-95 cursor-pointer ${
          isTextModeOpen
            ? "bg-purple-600/30 border-purple-500/50 text-purple-200"
            : "bg-[#141824] border-slate-800/80 text-slate-200 hover:border-slate-700 hover:bg-[#1a2030]"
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
            ? "bg-amber-500/20 border-amber-500/50 text-amber-300"
            : "bg-[#141824] border-slate-800/80 text-slate-200 hover:border-slate-700 hover:bg-[#1a2030]"
        }`}
        title={speakerMuted ? "Unmute AI Voice" : "Mute AI Voice"}
      >
        {speakerMuted ? <VolumeX className="w-4 h-4 text-amber-400" /> : <Volume2 className="w-4 h-4" />}
        <span>Speaker</span>
      </button>

      {/* ── Submit Answer Button (When candidate has spoken/typed) ── */}
      {canFinishAnswer && (
        <button
          type="button"
          onClick={onFinishAnswer}
          disabled={isEvaluating}
          className="h-10 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
        >
          {isEvaluating ? (
            <>
              <span className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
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

      {/* ── End Interview Button ── */}
      <button
        type="button"
        onClick={onEndInterview}
        className="h-10 px-4 rounded-xl bg-[#ea4335] hover:bg-[#d9382b] text-white font-semibold text-xs flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
        title="End Interview"
      >
        <PhoneOff className="w-4 h-4" />
        <span className="whitespace-nowrap">End Interview</span>
      </button>
    </div>
  );
}
