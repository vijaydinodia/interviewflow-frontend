"use client";

import React, { useEffect, useRef, useState } from "react";
import { Sparkles, Volume2, VolumeX, Mic, Brain, Loader2 } from "lucide-react";

/**
 * AIInterviewerPanel
 * Top-Left 1:1 Aspect Ratio Panel:
 * - Exactly 1:1 aspect ratio with object-fit: cover
 * - Professional female AI interviewer portrait
 * - State badges: Speaking, Listening, Thinking, Processing
 * - Glowing purple border & ambient halo when speaking
 * - Audio waveform / equalizer bar when speaking
 * - Lip synchronization driven by actual TTS phoneme timing & requestAnimationFrame
 */
export default function AIInterviewerPanel({
  avatarSrc = "/avatars/female_interviewer_hd.jpg",
  interviewerName = "AI Interviewer",
  interviewerTitle = "Senior AI Technical Interviewer",
  state = "LISTENING", // "AI_SPEAKING" | "WAITING_FOR_CANDIDATE" | "CANDIDATE_SPEAKING" | "THINKING" | "PROCESSING" | "IDLE"
  currentSubtitle = "",
  speechCharIndex = 0,
  audioAnalyser = null,
  isSpeakerMuted = false,
  onToggleSpeaker = null,
  className = "",
}) {
  const isSpeaking =
    state === "AI_SPEAKING" ||
    state === "SPEAKING" ||
    state === "INTRODUCTION" ||
    state === "ASKING_QUESTION";
  const isThinking = state === "THINKING";
  const isProcessing = state === "PROCESSING" || state === "EVALUATING";
  const isListening =
    state === "WAITING_FOR_CANDIDATE" ||
    state === "CANDIDATE_SPEAKING" ||
    state === "LISTENING";

  // Real TTS Lip-Sync driver using requestAnimationFrame and phoneme energy
  const [mouthOpenFactor, setMouthOpenFactor] = useState(0);
  const [audioWaveformBars, setAudioWaveformBars] = useState([15, 25, 45, 60, 35, 20]);
  const animFrameRef = useRef(null);
  const lastTimeRef = useRef(Date.now());

  useEffect(() => {
    let active = true;

    if (!isSpeaking) {
      setMouthOpenFactor(0);
      return;
    }

    // Determine current phoneme vowel energy from speech text and char index
    const text = currentSubtitle || "";
    const activeChar = (text[speechCharIndex] || "").toLowerCase();
    const isVowelOpen = ["a", "o", "u"].includes(activeChar);
    const isVowelWide = ["e", "i", "y"].includes(activeChar);
    const isClosedConsonant = ["m", "b", "p"].includes(activeChar);

    let baseTarget = 0.35;
    if (isVowelOpen) baseTarget = 0.85;
    else if (isVowelWide) baseTarget = 0.65;
    else if (isClosedConsonant) baseTarget = 0.05;

    const updateFrame = () => {
      if (!active) return;

      const now = Date.now();
      const delta = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      // If audioAnalyser is provided, sample real frequency data
      let frequencyEnergy = baseTarget;
      if (audioAnalyser) {
        try {
          const freqData = new Uint8Array(audioAnalyser.frequencyBinCount);
          audioAnalyser.getByteFrequencyData(freqData);
          let sum = 0;
          for (let i = 0; i < 8; i++) sum += freqData[i];
          frequencyEnergy = Math.min(1, (sum / 8 / 255) * 1.6);
        } catch {}
      } else {
        // Natural speech modulation
        const wobble = Math.sin(now * 0.015) * 0.25;
        frequencyEnergy = Math.max(0.1, Math.min(0.95, baseTarget + wobble));
      }

      setMouthOpenFactor((prev) => prev + (frequencyEnergy - prev) * 0.28);

      // Compute dynamic equalizer bars
      const bar1 = Math.min(100, Math.max(15, frequencyEnergy * 85 + Math.sin(now * 0.02) * 15));
      const bar2 = Math.min(100, Math.max(20, frequencyEnergy * 105 + Math.cos(now * 0.025) * 20));
      const bar3 = Math.min(100, Math.max(25, frequencyEnergy * 120 + Math.sin(now * 0.03) * 18));
      const bar4 = Math.min(100, Math.max(20, frequencyEnergy * 95 + Math.cos(now * 0.02) * 15));
      const bar5 = Math.min(100, Math.max(15, frequencyEnergy * 70 + Math.sin(now * 0.015) * 10));
      setAudioWaveformBars([bar1, bar2, bar3, bar4, bar5]);

      animFrameRef.current = requestAnimationFrame(updateFrame);
    };

    animFrameRef.current = requestAnimationFrame(updateFrame);

    return () => {
      active = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isSpeaking, speechCharIndex, currentSubtitle, audioAnalyser]);

  // Status Badge Label & Color
  const getStatusBadge = () => {
    if (isSpeaking) {
      return {
        label: "Speaking",
        dotClass: "bg-purple-400 animate-pulse",
        containerClass: "bg-purple-500/20 text-purple-200 border-purple-500/40",
      };
    }
    if (isThinking) {
      return {
        label: "Thinking",
        dotClass: "bg-amber-400 animate-pulse",
        containerClass: "bg-amber-500/20 text-amber-200 border-amber-500/40",
      };
    }
    if (isProcessing) {
      return {
        label: "Processing",
        dotClass: "bg-indigo-400 animate-spin",
        containerClass: "bg-indigo-500/20 text-indigo-200 border-indigo-500/40",
      };
    }
    return {
      label: "Listening",
      dotClass: "bg-cyan-400",
      containerClass: "bg-slate-900/80 text-cyan-300 border-slate-700/60",
    };
  };

  const status = getStatusBadge();

  return (
    <div className={`relative flex flex-col items-start ${className}`}>
      {/* ── 1:1 Aspect Ratio Container ── */}
      <div
        className={`relative w-full aspect-square rounded-2xl sm:rounded-3xl overflow-hidden bg-[#0a0d14] border transition-all duration-300 shadow-2xl flex items-center justify-center group ${
          isSpeaking
            ? "border-purple-500/90 ring-2 ring-purple-500/40 shadow-[0_0_35px_rgba(168,85,247,0.35)]"
            : isThinking
            ? "border-amber-500/60 ring-1 ring-amber-500/20"
            : "border-slate-800/80 hover:border-slate-700"
        }`}
        style={{ aspectRatio: "1 / 1" }}
      >
        {/* Subtle Ambient Glow */}
        <div
          className={`absolute inset-0 transition-opacity duration-700 pointer-events-none ${
            isSpeaking
              ? "bg-gradient-to-t from-purple-950/40 via-transparent to-transparent opacity-90"
              : "opacity-0"
          }`}
        />

        {/* ── Professional Female Interviewer Photo ── */}
        <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
          <img
            src={avatarSrc}
            alt={interviewerName}
            className={`w-full h-full object-cover select-none transition-transform duration-700 ease-out ${
              isSpeaking
                ? "scale-[1.02] brightness-[1.02]"
                : isThinking
                ? "scale-[1.01] brightness-[0.98]"
                : "scale-100 brightness-100"
            }`}
            style={{
              aspectRatio: "1 / 1",
              objectFit: "cover",
            }}
            draggable={false}
            onError={(e) => {
              if (e.target.src !== "/avatars/female_interviewer_hd.jpg") {
                e.target.src = "/avatars/female_interviewer_hd.jpg";
              }
            }}
          />

          {/* Subtle natural mouth articulation overlay synchronized with TTS audio frequency */}
          {isSpeaking && (
            <div
              className="absolute pointer-events-none transition-transform duration-75 ease-out"
              style={{
                top: "56.5%",
                left: "48.2%",
                width: "14%",
                height: "6%",
                transform: `translate(-50%, -50%) scaleY(${1 + mouthOpenFactor * 0.45}) scaleX(${1 + mouthOpenFactor * 0.15})`,
                borderRadius: "50%",
                background: "radial-gradient(ellipse at center, rgba(140, 20, 40, 0.22) 0%, rgba(20, 10, 15, 0.1) 70%, transparent 100%)",
                mixBlendMode: "multiply",
              }}
            />
          )}
        </div>

        {/* Top-Right: Discreet Speaker Mute Toggle */}
        {onToggleSpeaker && (
          <div className="absolute top-3 right-3 z-20">
            <button
              type="button"
              onClick={onToggleSpeaker}
              className="p-1.5 rounded-xl bg-slate-950/70 border border-slate-800 text-slate-300 hover:text-white backdrop-blur-md transition-colors shadow-md cursor-pointer"
              title={isSpeakerMuted ? "Unmute AI Voice" : "Mute AI Voice"}
            >
              {isSpeakerMuted ? (
                <VolumeX className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-slate-300" />
              )}
            </button>
          </div>
        )}

        {/* Top-Left: Interviewer State Badge (Speaking, Listening, Thinking, Processing) */}
        <div className="absolute top-3 left-3 z-20">
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold backdrop-blur-md shadow-lg transition-all ${status.containerClass}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${status.dotClass}`} />
            <span>{status.label}</span>
          </div>
        </div>

        {/* Bottom Floating Glass Pill: AI Interviewer + Waveform */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between z-20 pointer-events-none">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/85 border border-slate-800/90 text-white font-medium text-xs backdrop-blur-md shadow-xl">
            <Sparkles className="w-3.5 h-3.5 text-purple-400 shrink-0" />
            <span className="font-semibold text-white tracking-tight text-xs truncate">
              {interviewerName}
            </span>
          </div>

          {/* Audio Equalizer Waveform when Speaking */}
          {isSpeaking && (
            <div className="flex items-end gap-1 px-2.5 py-1.5 rounded-xl bg-purple-950/80 border border-purple-500/40 backdrop-blur-md shadow-lg h-7">
              {audioWaveformBars.map((barHeight, idx) => (
                <span
                  key={idx}
                  className="w-1 bg-gradient-to-t from-purple-500 to-indigo-300 rounded-full transition-all duration-75"
                  style={{ height: `${Math.max(20, barHeight * 0.22)}px` }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
