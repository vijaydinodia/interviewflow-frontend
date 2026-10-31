"use client";

import React from "react";

/**
 * AIInterviewerAvatar
 * Clean, high-definition photorealistic interviewer presentation.
 * Displays the clean portrait without any artificial lip-sync cutouts or mouth distortions.
 */
export default function AIInterviewerAvatar({
  imageSrc = "/avatars/female_interviewer_hd.jpg",
  state = "LISTENING",
  isSpeaking = false,
  spokenText = "",
  speechCharIndex = 0,
  audioAnalyser = null,
  interviewerName = "AI Interviewer",
  className = "",
}) {
  const speakingState =
    isSpeaking ||
    state === "SPEAKING" ||
    state === "INTRODUCING" ||
    state === "ASKING_QUESTION";
  const listeningState =
    state === "LISTENING" || state === "WAITING_FOR_CANDIDATE";
  const thinkingState =
    state === "THINKING" || state === "PROCESSING" || state === "EVALUATING";

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center overflow-hidden select-none bg-[#0c0f17] ${className}`}
    >
      {/* ── High-Resolution Clean Portrait (Zero Distortion / No Lip-Sync Cutouts) ── */}
      <img
        src={imageSrc}
        alt={interviewerName}
        className={`w-full h-full object-cover transition-transform duration-1000 ease-in-out select-none ${
          speakingState
            ? "scale-[1.015] brightness-[1.02]"
            : thinkingState
            ? "scale-[1.008] brightness-[0.98]"
            : "scale-100 brightness-100"
        }`}
        draggable={false}
        onError={(e) => {
          // Fallback if image fails to load
          if (e.target.src !== "/avatars/female_interviewer_hd.jpg") {
            e.target.src = "/avatars/female_interviewer_hd.jpg";
          }
        }}
      />

      {/* ── Subtle State-Based Lighting Halos ── */}
      {speakingState && (
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-purple-950/30 via-transparent to-transparent animate-pulse" />
      )}

      {thinkingState && (
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-amber-950/20 via-transparent to-transparent animate-pulse" />
      )}
    </div>
  );
}
