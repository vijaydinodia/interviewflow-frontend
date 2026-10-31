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
    <div className={`w-full flex flex-col gap-4 max-w-7xl mx-auto select-none ${className}`}>
      {/* ══════════════ TOP STAGE ROW: TWO 1:1 CORNER PANELS + CLEAN CENTER ══════════════ */}
      <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-4 items-center justify-between">
        {/* TOP-LEFT: AI Interviewer 1:1 Container */}
        <div className="md:col-span-4 lg:col-span-3 flex justify-start">
          <div className="w-full max-w-[280px] sm:max-w-[320px] aspect-square">
            <AIInterviewerPanel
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
        </div>

        {/* CENTER AREA: Visually Clean Status & Context (Between/Below the 1:1 panels) */}
        <div className="md:col-span-4 lg:col-span-6 flex flex-col items-center justify-center px-2 py-1">
          <InterviewStatus
            state={state}
            currentQuestionNumber={currentQuestionNumber}
            totalQuestions={totalQuestions}
            currentTopic={currentTopic}
            activeProjectName={activeProjectName}
          />
        </div>

        {/* TOP-RIGHT: Candidate 1:1 Container */}
        <div className="md:col-span-4 lg:col-span-3 flex justify-end">
          <div className="w-full max-w-[280px] sm:max-w-[320px] aspect-square">
            <CandidateVideoPanel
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

      {/* ══════════════ CONVERSATION / TRANSCRIPT SECTION (WIDE HORIZONTAL) ══════════════ */}
      <div className="w-full mt-1">
        <ConversationPanel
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
    </div>
  );
}
