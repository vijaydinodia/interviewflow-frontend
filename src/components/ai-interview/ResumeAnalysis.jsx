"use client";

import { useState, useEffect, useRef } from "react";
import {
  Sparkles, CheckCircle2, Loader2, AlertCircle, RefreshCw,
  FileText, Cpu, Brain, Check, ShieldCheck
} from "lucide-react";
import { api } from "@/api";

const ANALYSIS_STEPS = [
  { id: "read", label: "Reading resume" },
  { id: "experience", label: "Extracting experience" },
  { id: "projects", label: "Identifying projects" },
  { id: "skills", label: "Identifying technical skills" },
  { id: "background", label: "Understanding career background" },
  { id: "interview", label: "Preparing personalized interview" },
];

export default function ResumeAnalysis({
  uploadData,
  onAnalysisComplete,
  onBack,
  isDark = true,
}) {
  const [completedSteps, setCompletedSteps] = useState([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [error, setError] = useState(null);
  const [analyzedData, setAnalyzedData] = useState(null);
  const requestedRef = useRef(false);

  useEffect(() => {
    if (!uploadData || requestedRef.current) return;
    requestedRef.current = true;
    startBackendAnalysis();
  }, [uploadData]);

  // Step through checklist smoothly
  useEffect(() => {
    if (currentStepIndex < ANALYSIS_STEPS.length) {
      const stepTimer = setTimeout(() => {
        setCompletedSteps((prev) => [...prev, ANALYSIS_STEPS[currentStepIndex].id]);
        setCurrentStepIndex((prev) => prev + 1);
      }, 700);
      return () => clearTimeout(stepTimer);
    } else if (analyzedData && !error) {
      // Completed all steps and backend returned data
      const transitionTimer = setTimeout(() => {
        onAnalysisComplete(analyzedData);
      }, 600);
      return () => clearTimeout(transitionTimer);
    }
  }, [currentStepIndex, analyzedData, error]);

  const startBackendAnalysis = async () => {
    setError(null);
    try {
      let res;
      if (uploadData.file) {
        const formData = new FormData();
        formData.append("resume", uploadData.file);
        if (uploadData.jobDescription) {
          formData.append("jobDescription", uploadData.jobDescription);
        }
        res = await api.post("/ai-interview/upload-cv", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        res = await api.post("/ai-interview/upload-cv", {
          resumeText: uploadData.resumeText,
          fileName: uploadData.fileName || "resume_text.txt",
          jobDescription: uploadData.jobDescription || "",
        });
      }

      if (res.data?.success && res.data?.data) {
        setAnalyzedData({
          candidateProfile: res.data.data.candidateProfile,
          resumeSummary: res.data.data.resumeSummary,
          resumeFileName: res.data.data.fileName || uploadData.fileName,
          resumeText: res.data.data.resumeText,
          jobDescription: uploadData.jobDescription || "",
        });
      } else {
        throw new Error(res.data?.message || "Unable to read this resume. Please upload a valid PDF or DOCX file.");
      }
    } catch (err) {
      console.error("[ResumeAnalysis] Error analyzing resume:", err);
      const errMsg = err.response?.data?.message || err.message || "Unable to read this resume. Please upload a valid PDF or DOCX file.";
      setError(errMsg);
    }
  };

  const handleRetry = () => {
    requestedRef.current = false;
    setError(null);
    setCompletedSteps([]);
    setCurrentStepIndex(0);
    setAnalyzedData(null);
    startBackendAnalysis();
  };

  return (
    <div className="w-full max-w-xl mx-auto text-center">
      {/* Header Badge */}
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-4 animate-pulse">
        <Brain className="w-3.5 h-3.5" />
        SambaNova AI Reasoning Engine
      </div>

      <h2 className="text-3xl font-extrabold text-white tracking-tight">
        Analyzing your resume...
      </h2>
      <p className="mt-2 text-slate-400 text-sm max-w-md mx-auto">
        Sarah Jenkins is reviewing your work history, verified technical stack, and architecture decisions.
      </p>

      {/* Progress Box */}
      <div className="mt-8 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl text-left">
        <div className="space-y-4">
          {ANALYSIS_STEPS.map((step, idx) => {
            const isCompleted = completedSteps.includes(step.id);
            const isCurrent = idx === currentStepIndex && !error;

            return (
              <div
                key={step.id}
                className={`flex items-center justify-between p-3.5 rounded-xl border transition-all duration-300 ${
                  isCompleted
                    ? "bg-emerald-950/20 border-emerald-500/30 text-emerald-300"
                    : isCurrent
                    ? "bg-slate-800/60 border-slate-700 text-white shadow-md shadow-slate-950/50 scale-[1.01]"
                    : "bg-slate-950/30 border-transparent text-slate-500"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs transition-colors ${
                      isCompleted
                        ? "bg-emerald-500 text-slate-950"
                        : isCurrent
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                        : "bg-slate-800 text-slate-600"
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-4 h-4 stroke-[3]" />
                    ) : isCurrent ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                    ) : (
                      idx + 1
                    )}
                  </div>
                  <span className="text-sm font-medium">{step.label}</span>
                </div>

                {isCompleted && (
                  <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Verified
                  </span>
                )}
                {isCurrent && (
                  <span className="text-xs text-slate-400 animate-pulse">
                    Processing...
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Error Notification */}
        {error && (
          <div className="mt-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm animate-in fade-in">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-rose-200">Analysis Failed</div>
                <div className="mt-0.5">{error}</div>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <button
                type="button"
                onClick={handleRetry}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry Analysis
              </button>
              <button
                type="button"
                onClick={onBack}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
              >
                Upload Different File
              </button>
            </div>
          </div>
        )}

        {/* Success Footer */}
        {analyzedData && !error && currentStepIndex >= ANALYSIS_STEPS.length && (
          <div className="mt-6 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-emerald-300 text-xs animate-in fade-in">
            <span className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Candidate profile synthesized. Transitioning to device check...
            </span>
            <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
          </div>
        )}
      </div>
    </div>
  );
}
