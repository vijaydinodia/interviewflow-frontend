"use client";

import { useState } from "react";
import ResumeUpload from "./ResumeUpload";
import ResumeAnalysis from "./ResumeAnalysis";
import CVPreparationPreview from "./CVPreparationPreview";
import DeviceCheck from "./DeviceCheck";
import AIInterviewRoom from "./AIInterviewRoom";
import InterviewResult from "./InterviewResult";
import { api } from "@/api";
import { Loader2, AlertCircle } from "lucide-react";

export default function AIInterviewSetup({
  user,
  isDark = true,
  onNavigateTab,
  onExit,
}) {
  // Steps: "UPLOAD" | "ANALYSIS" | "CV_PREVIEW" | "DEVICE_CHECK" | "INTERVIEW_ROOM" | "RESULT"
  const [step, setStep] = useState("UPLOAD");

  // State data across steps
  const [uploadData, setUploadData] = useState(null);
  const [analyzedData, setAnalyzedData] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [sessionData, setSessionData] = useState(null);
  const [feedbackReport, setFeedbackReport] = useState(null);
  const [initializingInterview, setInitializingInterview] = useState(false);
  const [initError, setInitError] = useState(null);

  // Step 1: Upload Complete -> Transition to Analysis
  const handleUploadSuccess = (data) => {
    setUploadData(data);
    setStep("ANALYSIS");
  };

  // Step 2: Analysis Complete -> Transition to Extracted CV & Interview Blueprint Preview
  const handleAnalysisComplete = (analysisResult) => {
    setAnalyzedData(analysisResult);
    setStep("CV_PREVIEW");
  };

  // Step 3: CV Preview Confirmed -> Transition to Device Check
  const handleProceedFromCVPreview = ({ candidateName }) => {
    if (candidateName && analyzedData?.candidateProfile?.candidate) {
      setAnalyzedData((prev) => ({
        ...prev,
        candidateProfile: {
          ...prev.candidateProfile,
          candidate: {
            ...prev.candidateProfile.candidate,
            name: candidateName,
          },
        },
      }));
    }
    setStep("DEVICE_CHECK");
  };

  // Step 4: Device Check Passed -> Call backend /api/ai-interview/start-cv & enter room
  const handleStartInterview = async ({ stream }) => {
    if (!analyzedData?.candidateProfile) return;
    setInitializingInterview(true);
    setInitError(null);

    try {
      const res = await api.post("/ai-interview/start-cv", {
        candidateProfile: analyzedData.candidateProfile,
        resumeFileName: analyzedData.resumeFileName || "resume.pdf",
        resumeText: analyzedData.resumeText || "",
        jobDescription: analyzedData.jobDescription || jobDescription || "",
        totalQuestions: 6,
      });

      if (res.data?.success && res.data?.data) {
        const session = res.data.data;
        setSessionData({
          ...session,
          isCVSession: true,
          candidateProfile: analyzedData.candidateProfile,
          stream,
        });
        setStep("INTERVIEW_ROOM");
      } else {
        throw new Error(res.data?.message || "Failed to initialize CV-based AI interview.");
      }
    } catch (err) {
      console.error("[AIInterviewSetup] startCVInterview error:", err);
      const errMsg = err.response?.data?.message || err.message || "Failed to start interview. Please retry.";
      setInitError(errMsg);
    } finally {
      setInitializingInterview(false);
    }
  };

  // Step 5: Interview Completed -> Transition to Result Report
  const handleInterviewComplete = (feedback) => {
    setFeedbackReport(feedback);
    setStep("RESULT");
  };

  const handleRestart = () => {
    setUploadData(null);
    setAnalyzedData(null);
    setSessionData(null);
    setFeedbackReport(null);
    setStep("UPLOAD");
  };

  return (
    <div className="w-full min-h-[600px] flex flex-col justify-center">
      {initializingInterview && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-4 shadow-xl">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
          <h2 className="text-xl font-bold text-white">Sarah Jenkins is entering the interview room...</h2>
          <p className="text-sm text-slate-400 mt-1 max-w-sm">
            Setting up your personalized interview based on your verified resume projects and skills.
          </p>
        </div>
      )}

      {initError && (
        <div className="max-w-md mx-auto mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{initError}</span>
        </div>
      )}

      {/* Step 1: Upload CV */}
      {step === "UPLOAD" && (
        <ResumeUpload
          onSuccess={handleUploadSuccess}
          isDark={isDark}
          jobDescription={jobDescription}
          setJobDescription={setJobDescription}
        />
      )}

      {/* Step 2: Resume Analysis */}
      {step === "ANALYSIS" && (
        <ResumeAnalysis
          uploadData={uploadData}
          onAnalysisComplete={handleAnalysisComplete}
          onBack={() => setStep("UPLOAD")}
          isDark={isDark}
        />
      )}

      {/* Step 3: Extracted CV Details & AI Interview Blueprint Review */}
      {step === "CV_PREVIEW" && analyzedData && (
        <CVPreparationPreview
          analyzedData={analyzedData}
          onProceed={handleProceedFromCVPreview}
          onBack={() => setStep("UPLOAD")}
          isDark={isDark}
        />
      )}

      {/* Step 4: Device Check */}
      {step === "DEVICE_CHECK" && (
        <DeviceCheck
          user={user}
          analyzedData={analyzedData}
          onStartInterview={handleStartInterview}
          onBack={() => setStep("CV_PREVIEW")}
          isDark={isDark}
        />
      )}

      {/* Step 5: Live Interview Room with Sarah Jenkins */}
      {step === "INTERVIEW_ROOM" && sessionData && (
        <AIInterviewRoom
          initialSession={sessionData}
          user={user}
          isDark={isDark}
          onComplete={handleInterviewComplete}
          onExit={onExit || (() => setStep("UPLOAD"))}
        />
      )}

      {/* Step 6: Final Bar Raiser Feedback Report */}
      {step === "RESULT" && (
        <InterviewResult
          feedback={feedbackReport}
          candidateProfile={analyzedData?.candidateProfile}
          onRestart={handleRestart}
          onDashboard={onExit || (() => setStep("UPLOAD"))}
          isDark={isDark}
        />
      )}
    </div>
  );
}
