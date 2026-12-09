"use client";

import React from "react";
import AIInterviewerPanel from "./AIInterviewerPanel";
import CandidateVideoPanel from "./CandidateVideoPanel";
import ConversationPanel from "./ConversationPanel";

/**
 * InterviewStage
 * Orchestrates the 2-column desktop workspace layout:
 * - Left: ConversationPanel + compact topic strip
 * - Right: AI Interviewer (top) & Candidate Video (bottom)
 */
export default function InterviewStage({
  state = "LISTENING", // "AI_SPEAKING" | "WAITING_FOR_CANDIDATE" | "CANDIDATE_SPEAKING" | "THINKING" | "PROCESSING" | "IDLE"
  interviewerAvatar = "/avatars/female_interviewer_hd.jpg",
  interviewerName = "AI Interviewer",
  candidateName = "You",
  stream = null,
  micMuted = false,
  cameraOff = false,
  speakerMuted = false,
  currentSubtitle = "",
  speechCharIndex = 0,
  audioAnalyser = null,
  currentQuestionNumber = 4,
  totalQuestions = 10,
  currentTopic = "Technical Architecture",
  activeProjectName = "",
  messages = [],
  interimTranscript = "",
  candidateSpeechText = "",
  onToggleSpeaker = null,
  onToggleMic = null,
  onToggleCamera = null,
  isDark = true,
  className = "",
}) {
  const isAISpeaking =
    state === "AI_SPEAKING" ||
    state === "SPEAKING" ||
    state === "INTRODUCTION" ||
    state === "ASKING_QUESTION";
  const isCandidateSpeaking = state === "CANDIDATE_SPEAKING";

  return (
    <div className={`w-full flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4 select-none ${className}`}>
      {/* ══════════════ LEFT SIDE: CHAT / CONVERSATION ══════════════ */}
      <div className="lg:col-span-8 flex flex-col min-h-0 gap-2.5">
        {/* Compact Status & Topic Strip */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2 px-4 py-2 rounded-xl border text-xs shrink-0 transition-colors ${
            isDark
              ? "bg-zinc-950 border-white/10 text-zinc-200"
              : "bg-white border-zinc-200 text-zinc-900 shadow-xs"
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-semibold border ${
                isDark
                  ? "bg-zinc-900 border-white/15 text-zinc-100"
                  : "bg-zinc-100 border-zinc-200 text-zinc-900"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isAISpeaking
                    ? isDark
                      ? "bg-white animate-pulse"
                      : "bg-zinc-950 animate-pulse"
                    : isCandidateSpeaking
                    ? "bg-emerald-500 animate-pulse"
                    : isDark
                    ? "bg-zinc-500"
                    : "bg-zinc-400"
                }`}
              />
              {isAISpeaking
                ? "AI Speaking"
                : isCandidateSpeaking
                ? "Listening to You"
                : state === "PROCESSING" || state === "THINKING"
                ? "Evaluating..."
                : "Your Turn"}
            </span>
            <span className={`font-semibold truncate ${isDark ? "text-zinc-200" : "text-zinc-900"}`}>
              {currentTopic}
            </span>
          </div>
          {activeProjectName && (
            <span className={`text-[11px] truncate ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
              Project: <strong className={isDark ? "text-zinc-100" : "text-zinc-950"}>{activeProjectName}</strong>
            </span>
          )}
        </div>

        {/* Full-Height Conversation Chat */}
        <ConversationPanel
          className="flex-1 min-h-0"
          messages={messages}
          interimTranscript={interimTranscript}
          candidateSpeechText={candidateSpeechText}
          isCandidateSpeaking={isCandidateSpeaking}
          isAISpeaking={isAISpeaking}
          interviewerName={interviewerName}
          candidateName={candidateName}
          interviewerAvatar={interviewerAvatar}
          isDark={isDark}
        />
      </div>

      {/* ══════════════ RIGHT SIDE: INTERVIEWER (TOP) & CANDIDATE (BOTTOM) ══════════════ */}
      <div className="lg:col-span-4 flex flex-col gap-3 min-h-0">
        <div className="flex-1 min-h-[190px]">
          <AIInterviewerPanel
            className="w-full h-full"
            avatarSrc={interviewerAvatar}
            interviewerName={interviewerName}
            state={state}
            currentSubtitle={currentSubtitle}
            speechCharIndex={speechCharIndex}
            audioAnalyser={audioAnalyser}
            isSpeakerMuted={speakerMuted}
            onToggleSpeaker={onToggleSpeaker}
          />
        </div>

        <div className="flex-1 min-h-[190px]">
          <CandidateVideoPanel
            className="w-full h-full"
            candidateName={candidateName}
            stream={stream}
            micMuted={micMuted}
            cameraOff={cameraOff}
            isListening={state === "WAITING_FOR_CANDIDATE" || state === "LISTENING"}
            isCandidateSpeaking={isCandidateSpeaking}
            audioAnalyser={audioAnalyser}
            onToggleMic={onToggleMic}
            onToggleCamera={onToggleCamera}
          />
        </div>
      </div>
    </div>
  );
}
