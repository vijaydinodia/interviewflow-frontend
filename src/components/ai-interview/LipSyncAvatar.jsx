"use client";

import React from "react";
import AIInterviewerAvatar from "./AIInterviewerAvatar";

/**
 * LipSyncAvatar (Backwards-compatible wrapper around AIInterviewerAvatar)
 */
export default function LipSyncAvatar({
  imageSrc = "/avatars/sarah_jenkins.jpg",
  isSpeaking = false,
  spokenText = "",
  speechCharIndex = 0,
  audioAnalyser = null,
  state = "LISTENING",
}) {
  return (
    <AIInterviewerAvatar
      imageSrc={imageSrc}
      isSpeaking={isSpeaking}
      spokenText={spokenText}
      speechCharIndex={speechCharIndex}
      audioAnalyser={audioAnalyser}
      state={state}
    />
  );
}
