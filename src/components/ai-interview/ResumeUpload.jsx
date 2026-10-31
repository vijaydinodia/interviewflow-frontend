"use client";

import { useState, useRef } from "react";
import {
  Upload, FileText, CheckCircle2, AlertCircle, FileCode,
  Sparkles, ArrowRight, X, Shield, RefreshCw
} from "lucide-react";

export default function ResumeUpload({
  onSuccess,
  isDark = true,
  jobDescription = "",
  setJobDescription,
}) {
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [useTextMode, setUseTextMode] = useState(false);
  const [pastedText, setPastedText] = useState("");
  const inputRef = useRef(null);

  const validateAndSetFile = (selectedFile) => {
    setError(null);
    if (!selectedFile) return;

    // 1. File Type validation
    const validExtensions = [".pdf", ".docx", ".doc", ".txt"];
    const ext = "." + (selectedFile.name.split(".").pop() || "").toLowerCase();
    const isValidType =
      validExtensions.includes(ext) ||
      selectedFile.type === "application/pdf" ||
      selectedFile.type.includes("wordprocessingml") ||
      selectedFile.type === "text/plain";

    if (!isValidType) {
      setError("Unable to read this resume. Please upload a valid PDF or DOCX file.");
      setFile(null);
      return;
    }

    // 2. File size validation (10MB limit)
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("File size exceeds 10MB. Please upload a smaller PDF or DOCX resume.");
      setFile(null);
      return;
    }

    // 3. Empty file validation
    if (selectedFile.size === 0) {
      setError("Unable to read this resume. The uploaded file is empty.");
      setFile(null);
      return;
    }

    setFile(selectedFile);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleContinue = async () => {
    if (useTextMode) {
      if (!pastedText || pastedText.trim().length < 50) {
        setError("Unable to read this resume. Please provide at least 50 characters of resume details.");
        return;
      }
      onSuccess({
        file: null,
        fileName: "resume_text.txt",
        resumeText: pastedText.trim(),
        jobDescription: jobDescription?.trim() || "",
      });
      return;
    }

    if (!file) {
      setError("Please select or drop a valid PDF or DOCX resume before continuing.");
      return;
    }

    onSuccess({
      file,
      fileName: file.name,
      resumeText: "",
      jobDescription: jobDescription?.trim() || "",
    });
  };


  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Header Banner */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-3">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          Real-World CV-Based AI Interview
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Upload Your Resume
        </h1>
        <p className="mt-2 text-slate-400 text-sm sm:text-base max-w-lg mx-auto">
          Upload your CV to begin your personalized interview. Sarah Jenkins, your AI technical interviewer, will review your claimed projects, engineering choices, and career experience.
        </p>
      </div>

      {/* Main Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        {/* Top Segmented Mode Switcher */}
        <div className="flex items-center gap-2 p-1.5 bg-slate-950/80 rounded-xl border border-slate-800 mb-6">
          <button
            type="button"
            onClick={() => setUseTextMode(false)}
            className={`flex-1 py-2.5 px-4 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              !useTextMode
                ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            Upload Document (PDF / DOCX)
          </button>
          <button
            type="button"
            onClick={() => setUseTextMode(true)}
            className={`flex-1 py-2.5 px-4 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              useTextMode
                ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            Paste Resume Details
          </button>
        </div>

        {!useTextMode ? (
          <div>
            {/* Drag & Drop Zone */}
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
              className={`relative border-2 border-dashed rounded-2xl p-8 sm:p-10 text-center cursor-pointer transition-all duration-200 ${
                dragActive
                  ? "border-emerald-500 bg-emerald-500/10 scale-[1.01]"
                  : file
                  ? "border-emerald-500/50 bg-emerald-950/20"
                  : "border-slate-700/80 hover:border-slate-500 bg-slate-950/40 hover:bg-slate-950/60"
              }`}
            >
              <input
                ref={inputRef}
                type="file"
                accept=".pdf,.docx,.doc,.txt"
                onChange={handleFileChange}
                className="hidden"
              />

              <div className="flex flex-col items-center justify-center">
                {file ? (
                  <div className="flex flex-col items-center">
                    <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mb-3 shadow-lg shadow-emerald-500/10">
                      <FileText className="w-8 h-8" />
                    </div>
                    <span className="text-white font-medium text-base truncate max-w-xs sm:max-w-md">
                      {file.name}
                    </span>
                    <span className="text-slate-400 text-xs mt-1">
                      {(file.size / (1024 * 1024)).toFixed(2)} MB • Ready for AI review
                    </span>
                    <div className="mt-3 flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/30">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Document attached
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="w-16 h-16 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-300 mb-4 group-hover:scale-110 transition-transform">
                      <Upload className="w-8 h-8" />
                    </div>
                    <p className="text-white font-semibold text-lg">
                      Drag & Drop Resume
                    </p>
                    <p className="text-slate-400 text-sm mt-1">
                      or <span className="text-emerald-400 underline font-medium">Browse from your computer</span>
                    </p>
                    <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                      <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono">PDF</span>
                      <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono">DOCX</span>
                      <span>• Up to 10MB</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-semibold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-400" />
                Paste CV / Resume Content
              </label>
              <button
                type="button"
                onClick={() => {
                  setPastedText(`Alex Morgan
Senior Full Stack Engineer
alex.morgan@example.com | (555) 234-5678 | San Francisco, CA

SUMMARY
Full Stack Engineer with 4+ years of experience designing scalable microservices, real-time web applications, and resilient database architectures.

TECHNICAL SKILLS
Languages: JavaScript, TypeScript, Python
Frontend: React, Next.js, Redux Toolkit, TailwindCSS
Backend: Node.js, Express, NestJS, REST APIs, GraphQL
Databases: MongoDB, PostgreSQL, Redis
Cloud & Tools: Docker, Kubernetes, AWS (S3, ECS), Git, Kafka, WebSockets

PROJECTS
MediCore - Real-Time Healthcare Coordination System
- Architected a HIPAA-compliant real-time platform serving 40,000 active users.
- Built asynchronous communication layer using WebSockets and Redis pub/sub.
- Designed MongoDB collections with compound indexing, decreasing read latency by 45%.
- Implemented JWT-based role authentication with refresh token rotation.

CloudScale - Distributed Background Task Processing Engine
- Engineered distributed job scheduler processing 200,000 tasks/hour with Kafka and Node.js.
- Deployed on Docker container clusters with automated health checks and backpressure.

EXPERIENCE
Lead Software Engineer | Apex Solutions (2022 - Present)
- Led team of 5 engineers delivering high-throughput API microservices.
- Reduced database bottleneck incidents by 60% through query caching and indexing.

EDUCATION
B.S. in Computer Science | University of California, Berkeley`);
                  setError(null);
                }}
                className="text-xs text-purple-400 hover:text-purple-300 font-semibold cursor-pointer"
              >
                + Load Example CV
              </button>
            </div>
            <textarea
              rows={9}
              value={pastedText}
              onChange={(e) => {
                setPastedText(e.target.value);
                setError(null);
              }}
              placeholder="Paste your resume text here (experience, skills, projects, education)..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500 font-mono resize-y"
            />
            <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
              <span className="text-[11px] text-slate-500">Provide detailed projects, technologies, and architecture claims.</span>
              <span>{pastedText.length} characters</span>
            </div>
          </div>
        )}

        {/* Optional Target Job Description */}
        <div className="mt-6 pt-5 border-t border-slate-800">
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Target Job Description <span className="text-slate-500 font-normal lowercase">(optional)</span>
          </label>
          <input
            type="text"
            value={jobDescription || ""}
            onChange={(e) => setJobDescription && setJobDescription(e.target.value)}
            placeholder="e.g. Senior Backend Engineer (Node.js, Microservices, High Concurrency)"
            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500 transition-colors"
          />
          <p className="text-[11px] text-slate-500 mt-1.5">
            If provided, Sarah Jenkins will align relevant questions with this target role while evaluating your CV.
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mt-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3 text-rose-300 text-sm animate-in fade-in">
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-400 mt-0.5" />
            <div className="flex-1">
              <span className="font-semibold block">Invalid Resume</span>
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* Privacy Note */}
        <div className="mt-6 flex items-center gap-2 text-xs text-slate-400 bg-slate-950/40 p-3 rounded-xl border border-slate-800/80">
          <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            Your CV is used exclusively to generate personalized interview questions and evaluate claims. We do not share your data.
          </span>
        </div>

        {/* Continue Button */}
        <button
          type="button"
          onClick={handleContinue}
          disabled={uploading || (!file && (!useTextMode || !pastedText.trim()))}
          className="mt-6 w-full py-3.5 px-6 rounded-xl font-bold text-white bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all transform active:scale-[0.99]"
        >
          {uploading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Processing Document...
            </>
          ) : (
            <>
              Continue to Resume Analysis
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
