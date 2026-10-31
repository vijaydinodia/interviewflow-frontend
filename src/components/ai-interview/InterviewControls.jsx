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
    <div className="w-full flex flex-wrap items-center justify-center gap-3 sm:gap-4 py-2 select-none">
      {/* ── Mute Button ── */}
      <button
        type="button"
        onClick={onToggleMic}
        className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex flex-col items-center justify-center gap-1 border transition-all duration-200 shadow-lg active:scale-95 ${
          micMuted
            ? "bg-rose-500/20 border-rose-500/50 text-rose-300"
            : "bg-[#141824] border-slate-800/80 text-slate-300 hover:text-white hover:border-slate-700 hover:bg-[#1a2030]"
        }`}
        title={micMuted ? "Unmute Microphone" : "Mute Microphone"}
      >
        {micMuted ? <MicOff className="w-4 h-4 text-rose-400" /> : <Mic className="w-4 h-4 text-slate-200" />}
        <span className="text-[10px] font-medium tracking-tight">{micMuted ? "Unmute" : "Mute"}</span>
      </button>

      {/* ── Camera Button ── */}
      <button
        type="button"
        onClick={onToggleCamera}
        className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex flex-col items-center justify-center gap-1 border transition-all duration-200 shadow-lg active:scale-95 ${
          cameraOff
            ? "bg-rose-500/20 border-rose-500/50 text-rose-300"
            : "bg-[#141824] border-slate-800/80 text-slate-300 hover:text-white hover:border-slate-700 hover:bg-[#1a2030]"
        }`}
        title={cameraOff ? "Turn Camera On" : "Turn Camera Off"}
      >
        {cameraOff ? <VideoOff className="w-4 h-4 text-rose-400" /> : <Video className="w-4 h-4 text-slate-200" />}
        <span className="text-[10px] font-medium tracking-tight">Camera</span>
      </button>

      {/* ── Transcript / Text Fallback Button ── */}
      <button
        type="button"
        onClick={onToggleTextInput}
        className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex flex-col items-center justify-center gap-1 border transition-all duration-200 shadow-lg active:scale-95 ${
          isTextModeOpen
            ? "bg-purple-600/30 border-purple-500/50 text-purple-200"
            : "bg-[#141824] border-slate-800/80 text-slate-300 hover:text-white hover:border-slate-700 hover:bg-[#1a2030]"
        }`}
        title="Toggle Manual Text Input Fallback"
      >
        <MessageSquare className="w-4 h-4 text-slate-200" />
        <span className="text-[10px] font-medium tracking-tight">Transcript</span>
      </button>

      {/* ── Speaker Mute Button ── */}
      <button
        type="button"
        onClick={onToggleSpeaker}
        className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex flex-col items-center justify-center gap-1 border transition-all duration-200 shadow-lg active:scale-95 ${
          speakerMuted
            ? "bg-amber-500/20 border-amber-500/50 text-amber-300"
            : "bg-[#141824] border-slate-800/80 text-slate-300 hover:text-white hover:border-slate-700 hover:bg-[#1a2030]"
        }`}
        title={speakerMuted ? "Unmute AI Speaker Voice" : "Mute AI Speaker Voice"}
      >
        {speakerMuted ? <VolumeX className="w-4 h-4 text-amber-400" /> : <Volume2 className="w-4 h-4 text-slate-200" />}
        <span className="text-[10px] font-medium tracking-tight">Speaker</span>
      </button>

      {/* ── Settings Button ── */}
      <button
        type="button"
        onClick={onToggleTextInput}
        className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#141824] border border-slate-800/80 text-slate-300 hover:text-white hover:border-slate-700 hover:bg-[#1a2030] flex flex-col items-center justify-center gap-1 transition-all duration-200 shadow-lg active:scale-95"
        title="Settings & Input Preferences"
      >
        <Settings className="w-4 h-4 text-slate-200" />
        <span className="text-[10px] font-medium tracking-tight">Settings</span>
      </button>

      {/* ── Optional Submit Answer Button (If candidate has finished speaking) ── */}
      {canFinishAnswer && (
        <button
          type="button"
          onClick={onFinishAnswer}
          disabled={isEvaluating}
          className="h-14 sm:h-16 px-5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-emerald-500/25 transition-all active:scale-95 disabled:opacity-50"
        >
          {isEvaluating ? (
            <>
              <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
              <span>Evaluating...</span>
            </>
          ) : (
            <>
              <CheckCircle className="w-4 h-4 text-slate-950" />
              <span>Submit Answer</span>
            </>
          )}
        </button>
      )}

      {/* ── Prominent End Interview Button ── */}
      <button
        type="button"
        onClick={onEndInterview}
        className="h-14 sm:h-16 px-6 rounded-2xl bg-[#ea4335] hover:bg-[#d9382b] text-white font-bold text-xs sm:text-sm flex items-center gap-2.5 shadow-xl shadow-red-500/25 transition-all active:scale-95 ml-1 sm:ml-2"
        title="End Interview & View Bar Raiser Feedback Report"
      >
        <PhoneOff className="w-4 h-4 text-white" />
        <span className="tracking-tight whitespace-nowrap">End Interview</span>
      </button>
    </div>
  );
}
