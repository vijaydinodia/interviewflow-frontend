"use client";

import React from "react";
import AIInterviewerPanel from "./AIInterviewerPanel";
import CandidateVideoPanel from "./CandidateVideoPanel";
import InterviewStatus from "./InterviewStatus";
import ConversationPanel from "./ConversationPanel";

/**
 * InterviewStage
 * Orchestrates the 16:9 desktop workspace layout:
 * - Top Row: AI Interviewer (top-left 1:1) <──> Clean Center (InterviewStatus) <──> Candidate (top-right 1:1)
 * - Middle: Wide horizontal ConversationPanel (below the video panels)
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
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 rounded-xl bg-[#0d111a]/90 border border-slate-800/80 text-xs shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-semibold ${
                isAISpeaking
                  ? "bg-purple-500/15 text-purple-300 border border-purple-500/30"
                  : isCandidateSpeaking
                  ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                  : "bg-slate-800 text-slate-300 border border-slate-700"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isAISpeaking
                    ? "bg-purple-400 animate-pulse"
                    : isCandidateSpeaking
                    ? "bg-emerald-400 animate-pulse"
                    : "bg-slate-400"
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
            <span className="font-semibold text-slate-200 truncate">
              {currentTopic}
            </span>
          </div>
          {activeProjectName && (
            <span className="text-[11px] text-slate-400 truncate">
              Project: <strong className="text-slate-200">{activeProjectName}</strong>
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
