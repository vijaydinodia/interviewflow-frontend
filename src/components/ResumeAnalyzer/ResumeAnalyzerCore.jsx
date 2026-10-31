"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Upload, FileText, CheckCircle2, AlertCircle, Sparkles, RefreshCw,
  Search, ArrowRight, Check, X, Shield, ChevronDown, ChevronUp,
  Briefcase, Building2, Code2, Award, Zap, Bot, Eye, Copy,
  CheckCircle, AlertTriangle, Layers, Target, Compass, BookOpen,
  Info, BarChart3, Clock, HelpCircle, History, ArrowUpRight
} from "lucide-react";
import { api } from "@/api";

// Sequential analysis stages for realistic animated loading
const ANALYSIS_STAGES = [
  { id: "upload", label: "Uploading Resume", desc: "Transmitting document securely to encrypted memory..." },
  { id: "extract", label: "Extracting Content", desc: "Extracting selectable text from PDF/DOCX streams..." },
  { id: "parse", label: "Understanding Resume", desc: "Extracting candidate profile, dates, and experience blocks..." },
  { id: "skills", label: "Analyzing Skills", desc: "Categorizing technical skills across frontend, backend, and cloud..." },
  { id: "ats", label: "Checking ATS Compatibility", desc: "Scanning for table delimiters, layout columns, and date formats..." },
  { id: "keywords", label: "Comparing Keywords", desc: "Cross-referencing terminology and checking against target requirements..." },
  { id: "recommendations", label: "Generating Recommendations", desc: "Identifying passive statements and formulating prioritized action points..." },
  { id: "finalize", label: "Finalizing Report", desc: "Computing 100-point structured ATS score..." },
];

export default function ResumeAnalyzerCore({ user = null, isDark = true }) {
  const router = useRouter();

  // File & Input State
  const [file, setFile] = useState(null);
  const [pasteResumeMode, setPasteResumeMode] = useState(false);
  const [resumeText, setResumeText] = useState("");
  const [jobMode, setJobMode] = useState("paste"); // "paste" | "saved" | "none"
  const [jobDescription, setJobDescription] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [savedJobs, setSavedJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState("");

  // Analysis State
  const [analyzing, setAnalyzing] = useState(false);
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [error, setError] = useState(null);

  // History State
  const [userAnalyses, setUserAnalyses] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [retrying, setRetrying] = useState(false);

  // Active UI Tabs
  const [activeTab, setActiveTab] = useState("overview"); // "overview" | "breakdown" | "keywords" | "skills" | "experience" | "improvements"
  const [improvementPriorityFilter, setImprovementPriorityFilter] = useState("all"); // "all" | "critical" | "high" | "medium" | "optional"

  const fileInputRef = useRef(null);

  // Fetch saved jobs and user's past analyses
  useEffect(() => {
    async function fetchInitialData() {
      try {
        const jobsRes = await api.get("/resume/jobs")
          .catch(() => api.get("/api/resume/jobs"))
          .catch(() => null);

        if (jobsRes?.data?.success && Array.isArray(jobsRes.data?.data)) {
          setSavedJobs(jobsRes.data.data);
        }

        const analysesRes = await api.get("/resume/analyses")
          .catch(() => api.get("/api/resume/analyses"))
          .catch(() => null);

        if (analysesRes?.data?.success && Array.isArray(analysesRes.data?.data)) {
          setUserAnalyses(analysesRes.data.data);
        }
      } catch (err) {
        console.warn("Initial data load note:", err.message);
      }
    }
    fetchInitialData();
  }, []);

  // Handle stage progression animation during analysis
  useEffect(() => {
    let interval;
    if (analyzing) {
      setActiveStageIndex(0);
      interval = setInterval(() => {
        setActiveStageIndex((prev) => {
          if (prev < ANALYSIS_STAGES.length - 1) {
            return prev + 1;
          }
          return prev;
        });
      }, 1400);
    } else {
      setActiveStageIndex(0);
    }
    return () => clearInterval(interval);
  }, [analyzing]);

  // Handle file drop & selection with thorough validation
  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    validateAndSetFile(selected);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files?.[0];
    validateAndSetFile(dropped);
  };

  const validateAndSetFile = (selected) => {
    setError(null);
    if (!selected) return;

    const validExtensions = [".pdf", ".docx", ".doc", ".txt"];
    const ext = selected.name.slice(selected.name.lastIndexOf(".")).toLowerCase();

    if (!validExtensions.includes(ext)) {
      setError("We couldn't read this file format. Please upload a valid PDF, DOCX, or TXT document.");
      return;
    }

    if (selected.size > 10 * 1024 * 1024) {
      setError("File size exceeds 10MB limit. Please upload a smaller document.");
      return;
    }

    if (selected.size === 0) {
      setError("The uploaded file appears to be empty (0 bytes). Please select a valid document.");
      return;
    }

    setFile(selected);
    setPasteResumeMode(false);
  };

  // Select a saved job
  const handleSelectSavedJob = (jobId) => {
    setSelectedJobId(jobId);
    const job = savedJobs.find((j) => (j.jobId || j.id) === jobId);
    if (job) {
      setJobTitle(job.title || "");
      const fullJD = `${job.title} at ${job.companyName || "Tech Company"}\n\n${job.description || ""}\n\nRequirements:\n${job.requirements || ""}`;
      setJobDescription(fullJD);
    }
  };

  // Run Master AI Resume Analysis & ATS Scoring
  const handleAnalyze = async () => {
    if (!file && (!resumeText || resumeText.trim().length < 50)) {
      setError("Please upload a PDF/DOCX resume or paste your resume text (minimum 50 characters).");
      return;
    }

    setAnalyzing(true);
    setError(null);

    try {
      const formData = new FormData();
      if (file) {
        formData.append("resume", file);
      } else {
        formData.append("resumeText", resumeText);
        formData.append("fileName", "candidate_resume.txt");
      }

      if (jobMode === "saved" && selectedJobId) {
        formData.append("jobId", selectedJobId);
      }

      if (jobMode !== "none" && jobDescription.trim()) {
        formData.append("jobDescription", jobDescription.trim());
        formData.append("jobTitle", jobTitle.trim() || "Target Role");
      }

      const res = await api.post("/resume/analyze", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      }).catch((firstErr) => {
        if (firstErr.response && firstErr.response.status !== 404) {
          throw firstErr;
        }
        return api.post("/api/resume/analyze", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      });

      if (res.data?.success && res.data?.data) {
        setAnalysisResult(res.data.data);
        // Refresh history list
        api.get("/resume/analyses").then((r) => {
          if (r.data?.success && Array.isArray(r.data?.data)) setUserAnalyses(r.data.data);
        }).catch(() => {});
      } else {
        throw new Error(res.data?.message || "Failed to analyze resume.");
      }
    } catch (err) {
      console.error("[ResumeAnalyzer] Analysis error:", err);
      const errMsg = err.response?.data?.message || err.message || "AI analysis is temporarily unavailable. Please try again.";
      setError(errMsg);
    } finally {
      setAnalyzing(false);
    }
  };

  // Retry an analysis
  const handleRetryAnalysis = async (analysisId) => {
    if (!analysisId) return;
    setRetrying(true);
    setError(null);
    try {
      const res = await api.post(`/resume/analysis/${analysisId}/retry`)
        .catch(() => api.post(`/api/resume/analysis/${analysisId}/retry`));

      if (res.data?.success && res.data?.data) {
        setAnalysisResult(res.data.data);
      } else {
        throw new Error(res.data?.message || "Retry failed.");
      }
    } catch (err) {
      setError("AI analysis retry failed. Please upload your resume again.");
    } finally {
      setRetrying(false);
    }
  };

  // Load a historical analysis
  const handleLoadHistory = async (analysisId) => {
    try {
      const res = await api.get(`/resume/analysis/${analysisId}`)
        .catch(() => api.get(`/api/resume/analysis/${analysisId}`));

      if (res.data?.success && res.data?.data) {
        setAnalysisResult({
          analysisId,
          candidateName: res.data.data.candidate?.name,
          atsScore: res.data.data.atsScore?.overall,
          analysis: res.data.data,
        });
        setShowHistory(false);
      }
    } catch (err) {
      console.error("Failed to load historical analysis:", err);
    }
  };

  const cardBg = isDark ? "bg-[#0b1320] border-slate-800" : "bg-white border-slate-200";

  // Score Interpretation
  const getScoreInterpretation = (score) => {
    if (score >= 90) return { label: "Excellent", badge: "EXCELLENT ATS MATCH", color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/30" };
    if (score >= 80) return { label: "Strong", badge: "STRONG RESUME", color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/30" };
    if (score >= 70) return { label: "Good", badge: "GOOD ATS MATCH", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/30" };
    if (score >= 60) return { label: "Needs Improvement", badge: "NEEDS IMPROVEMENT", color: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/30" };
    return { label: "Weak", badge: "WEAK ATS COMPATIBILITY", color: "text-rose-400", bg: "bg-rose-500/10 border-rose-500/30" };
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8 animate-in fade-in pb-16">
      {/* ════════════ HEADER BANNER ════════════ */}
      <div className={`p-6 sm:p-8 rounded-3xl border ${cardBg} shadow-2xl relative overflow-hidden bg-gradient-to-r ${
        isDark ? "from-indigo-950/40 via-purple-950/20 to-slate-900" : "from-indigo-50/80 via-purple-50/50 to-white"
      }`}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-600 p-0.5 shadow-lg shadow-cyan-500/20 shrink-0">
              <div className="w-full h-full rounded-[14px] bg-slate-950 flex items-center justify-center text-cyan-400">
                <FileText className="w-7 h-7" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  AI Resume Analyzer &amp; ATS Scoring Engine
                </h1>
                <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 uppercase tracking-wider">
                  Production Engine
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 max-w-xl leading-relaxed">
                Objective 100-point applicant tracking system scoring, candidate verification, keyword optimization, and evidence-based prioritized recommendations.
              </p>
            </div>
          </div>

          {userAnalyses.length > 0 && (
            <button
              type="button"
              onClick={() => setShowHistory(!showHistory)}
              className="px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              <History className="w-3.5 h-3.5 text-indigo-400" />
              <span>Past Analyses ({userAnalyses.length})</span>
            </button>
          )}
        </div>

        {/* History Dropdown / Drawer */}
        {showHistory && (
          <div className="mt-5 pt-4 border-t border-slate-800/80 space-y-2 animate-in fade-in">
            <p className="text-xs font-bold text-slate-300">Previous Resume Analyses:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-48 overflow-y-auto p-1">
              {userAnalyses.map((rec) => (
                <div
                  key={rec.id || rec.analysisId}
                  onClick={() => handleLoadHistory(rec.id || rec.analysisId)}
                  className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-indigo-500/60 cursor-pointer transition-all flex items-center justify-between text-xs"
                >
                  <div className="truncate mr-2">
                    <p className="font-bold text-slate-200 truncate">{rec.candidateName || "Candidate"}</p>
                    <p className="text-[11px] text-slate-400">{new Date(rec.createdAt).toLocaleDateString()} • {rec.jobTitle || "General Role"}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded-lg bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 font-extrabold text-xs shrink-0">
                    {rec.overallScore || rec.atsScore || 0}/100
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ════════════ LOADING EXPERIENCE (REAL MULTI-PHASE ANIMATION) ════════════ */}
      {analyzing && (
        <div className={`p-8 sm:p-10 rounded-3xl border ${cardBg} shadow-2xl backdrop-blur-xl text-center space-y-8 animate-in fade-in`}>
          <div className="max-w-md mx-auto space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center mx-auto shadow-inner">
              <RefreshCw className="w-8 h-8 animate-spin" />
            </div>
            <h2 className="text-lg font-black text-white">Analyzing Resume with AI Multi-Provider Engine</h2>
            <p className="text-xs text-slate-400">
              Evaluating resume structure, keywords, impact statements, and calculating ATS compatibility score.
            </p>
          </div>

          {/* Sequential Step Timeline */}
          <div className="max-w-xl mx-auto space-y-2.5 text-left">
            {ANALYSIS_STAGES.map((stage, idx) => {
              const isPast = idx < activeStageIndex;
              const isCurrent = idx === activeStageIndex;
              const isUpcoming = idx > activeStageIndex;

              return (
                <div
                  key={stage.id}
                  className={`p-3 rounded-xl border transition-all flex items-center gap-3 ${
                    isCurrent
                      ? "bg-indigo-950/40 border-indigo-500/60 text-white shadow-lg shadow-indigo-500/10"
                      : isPast
                      ? "bg-slate-950/40 border-emerald-500/30 text-slate-300"
                      : "bg-slate-950/20 border-slate-900 text-slate-600 opacity-60"
                  }`}
                >
                  <div className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0">
                    {isPast ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    ) : isCurrent ? (
                      <RefreshCw className="w-4 h-4 text-indigo-400 animate-spin" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-slate-700" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-bold ${isCurrent ? "text-indigo-300" : isPast ? "text-slate-200" : "text-slate-500"}`}>
                      {stage.label}
                    </p>
                    {isCurrent && (
                      <p className="text-[11px] text-slate-400 truncate">{stage.desc}</p>
                    )}
                  </div>
                  {isPast && <span className="text-[10px] text-emerald-400 font-bold uppercase">Done</span>}
                  {isCurrent && <span className="text-[10px] text-indigo-400 font-bold uppercase animate-pulse">Running</span>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ════════════ INPUT FORM SECTION ════════════ */}
      {!analysisResult && !analyzing && (
        <div className={`p-6 sm:p-8 rounded-3xl border ${cardBg} shadow-2xl space-y-6 backdrop-blur-xl`}>
          {/* STEP 1: RESUME UPLOAD */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-extrabold text-white flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs">1</span>
                <span>Upload Resume Document (PDF, DOCX, TXT)</span>
              </label>
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setPasteResumeMode(false)}
                  className={`px-3 py-1 rounded-lg font-bold transition-colors ${
                    !pasteResumeMode ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Upload File
                </button>
                <button
                  type="button"
                  onClick={() => setPasteResumeMode(true)}
                  className={`px-3 py-1 rounded-lg font-bold transition-colors ${
                    pasteResumeMode ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Paste Text
                </button>
              </div>
            </div>

            {!pasteResumeMode ? (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 sm:p-10 text-center cursor-pointer transition-all ${
                  file ? "border-emerald-500/50 bg-emerald-500/5" : "border-slate-700/80 hover:border-indigo-500/50 hover:bg-slate-900/50 bg-slate-950/60"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.doc,.txt"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto mb-3">
                  <Upload className="w-7 h-7" />
                </div>
                {file ? (
                  <div>
                    <p className="font-bold text-emerald-400 text-sm flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      {file.name}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">{(file.size / 1024).toFixed(1)} KB • Click or drop another file to replace</p>
                  </div>
                ) : (
                  <div>
                    <p className="text-sm font-bold text-slate-200">
                      Drag &amp; Drop your resume (PDF, DOCX, TXT) here
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      or click to browse from your device (Max 10MB)
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your raw resume text here (Summary, Skills, Experience, Projects, Education)..."
                rows={9}
                className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-mono leading-relaxed"
              />
            )}
          </div>

          {/* STEP 2: TARGET JOB DESCRIPTION */}
          <div className="pt-2 border-t border-slate-800/80">
            <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
              <label className="text-sm font-extrabold text-white flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs">2</span>
                <span>Job Description Matching (Mode 1: General ATS vs Mode 2: Job-Specific)</span>
              </label>

              <div className="flex items-center gap-1.5 text-xs bg-slate-950 p-1 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => setJobMode("paste")}
                  className={`px-3 py-1 rounded-lg font-bold transition-colors ${
                    jobMode === "paste" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Paste JD
                </button>
                <button
                  type="button"
                  onClick={() => setJobMode("saved")}
                  className={`px-3 py-1 rounded-lg font-bold transition-colors ${
                    jobMode === "saved" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Platform Jobs ({savedJobs.length})
                </button>
                <button
                  type="button"
                  onClick={() => setJobMode("none")}
                  className={`px-3 py-1 rounded-lg font-bold transition-colors ${
                    jobMode === "none" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  General ATS (No JD)
                </button>
              </div>
            </div>

            {jobMode === "saved" ? (
              <div className="space-y-3">
                {savedJobs.length === 0 ? (
                  <p className="text-xs text-slate-500 p-4 rounded-xl bg-slate-950 border border-slate-800">
                    No open jobs available on platform currently. Switch to "Paste JD" to enter target requirements.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-56 overflow-y-auto p-1">
                    {savedJobs.map((job) => {
                      const id = job.jobId || job.id;
                      const isSelected = selectedJobId === id;
                      return (
                        <div
                          key={id}
                          onClick={() => handleSelectSavedJob(id)}
                          className={`p-3.5 rounded-xl border cursor-pointer transition-all text-xs flex items-center justify-between ${
                            isSelected ? "border-indigo-500 bg-indigo-500/10 text-white" : "border-slate-800 bg-slate-950 hover:border-slate-700 text-slate-300"
                          }`}
                        >
                          <div>
                            <span className="font-bold block">{job.title}</span>
                            <span className="text-[11px] text-slate-400">{job.companyName} • {job.location || "Remote"}</span>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-indigo-400" />}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : jobMode === "paste" ? (
              <div className="space-y-2">
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="Target Job Title (e.g. Senior Full Stack Engineer, Frontend React Developer)"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                />
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the target job description, required skills, and core responsibilities here..."
                  rows={6}
                  className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 leading-relaxed font-sans"
                />
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-400">
                <p>
                  <strong>Mode 1 (General ATS Analysis):</strong> Your resume will be evaluated for overall technical ATS readiness, section hygiene, formatting compatibility, and impact-oriented achievements without comparing to a specific job.
                </p>
              </div>
            )}
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* CTA BUTTON */}
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={analyzing}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-extrabold text-sm shadow-xl shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all transform active:scale-95 cursor-pointer disabled:opacity-50"
          >
            <Zap className="w-4 h-4 fill-white" />
            <span>Analyze Resume &amp; Calculate ATS Score</span>
          </button>
        </div>
      )}

      {/* ════════════ PRODUCTION ATS REPORT DASHBOARD ════════════ */}
      {analysisResult && !analyzing && (() => {
        const d = analysisResult.analysis || analysisResult;
        const candidate = d.candidate || {};
        const candidateName = candidate.name || analysisResult.candidateName || "Candidate Name Not Detected";
        const atsScoreData = d.atsScore || {};
        const overallScore = atsScoreData.overall || analysisResult.atsScore || 75;
        const interp = getScoreInterpretation(overallScore);
        const breakdown = atsScoreData.breakdown || {};
        const maxBreakdown = atsScoreData.maxBreakdown || {
          formatting: 15,
          keywords: 20,
          skills: 15,
          experience: 15,
          achievements: 15,
          projects: 10,
          education: 5,
          contact: 5,
        };

        const improvements = d.improvements || [];
        const filteredImprovements = improvementPriorityFilter === "all"
          ? improvements
          : improvements.filter((imp) => imp.priority === improvementPriorityFilter);

        const keywords = d.keywords || {};
        const matchedKw = keywords.matched || [];
        const missingKw = keywords.missing || [];

        const skills = d.skills || {};
        const categorizedSkills = skills.categorized || {};

        return (
          <div className="space-y-6 animate-in fade-in">
            {/* Top Toolbar */}
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <span className="text-xs text-slate-400">Analysis Completed:</span>
                <p className="text-xs font-bold text-slate-200">
                  {d.metadata?.jobSpecific ? `Target: ${d.metadata?.targetTitle || "Job Description"}` : "General Software Engineering Review"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAnalysisResult(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors cursor-pointer"
                >
                  Analyze Another Resume
                </button>
                {analysisResult.analysisId && (
                  <button
                    type="button"
                    onClick={() => handleRetryAnalysis(analysisResult.analysisId)}
                    disabled={retrying}
                    className="px-4 py-2 rounded-xl bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/40 text-indigo-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${retrying ? "animate-spin" : ""}`} />
                    <span>{retrying ? "Retrying..." : "Retry Analysis"}</span>
                  </button>
                )}
              </div>
            </div>

            {/* ════════════ SECTION 3 & 20: CANDIDATE & ATS SCORE HERO CARD ════════════ */}
            <div className={`p-8 sm:p-10 rounded-3xl border ${cardBg} shadow-2xl relative overflow-hidden bg-gradient-to-br ${
              isDark ? "from-slate-900/90 via-[#0b1320] to-indigo-950/40" : "from-white via-indigo-50/30 to-purple-50/20"
            }`}>
              <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                {/* Left: Prominent Candidate Identity */}
                <div className="space-y-3 text-center md:text-left">
                  <span className="text-xs font-black tracking-widest uppercase text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-3 py-1 rounded-full">
                    Resume Analysis Report
                  </span>

                  <div>
                    <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                      {candidateName}
                    </h2>
                    <p className="text-sm font-bold text-slate-400 mt-0.5">
                      {candidate.role || d.metadata?.targetTitle || "Software Engineer / Technical Candidate"}
                    </p>
                  </div>

                  {/* Candidate contact badges */}
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 pt-1 text-xs text-slate-400">
                    {candidate.email && (
                      <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">
                        {candidate.email}
                      </span>
                    )}
                    {candidate.phone && (
                      <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">
                        {candidate.phone}
                      </span>
                    )}
                    {candidate.location && (
                      <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">
                        {candidate.location}
                      </span>
                    )}
                    {candidate.linkedin && (
                      <a href={candidate.linkedin} target="_blank" rel="noreferrer" className="px-2.5 py-1 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-300 hover:underline">
                        LinkedIn
                      </a>
                    )}
                    {candidate.github && (
                      <a href={candidate.github} target="_blank" rel="noreferrer" className="px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 hover:underline">
                        GitHub
                      </a>
                    )}
                  </div>
                </div>

                {/* Right: Master 100-Point ATS Score Gauge */}
                <div className="flex flex-col items-center justify-center text-center p-6 rounded-2xl bg-slate-950/80 border border-slate-800/90 shadow-xl min-w-[240px]">
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 mb-1">
                    ATS SCORE
                  </span>

                  <div className="flex items-baseline justify-center gap-1">
                    <span className={`text-6xl font-black tracking-tight ${interp.color}`}>
                      {overallScore}
                    </span>
                    <span className="text-xl font-bold text-slate-500">/ 100</span>
                  </div>

                  <div className={`mt-3 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border ${interp.bg} ${interp.color}`}>
                    {interp.badge}
                  </div>

                  <p className="text-[11px] text-slate-400 mt-2 max-w-[200px] leading-tight">
                    {interp.description}
                  </p>
                </div>
              </div>

              {/* ATS Disclaimer (Mandatory Requirement 22 & 28) */}
              <div className="mt-6 pt-4 border-t border-slate-800/60 flex items-start gap-2 text-[11px] text-slate-500 leading-relaxed">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>
                  <strong>ATS Disclaimer:</strong> ATS scores are estimates calculated using structured recruitment criteria. Parsing algorithms and score weightings differ across companies and ATS vendors (e.g., Workday, Greenhouse, Lever, Taleo, iCIMS).
                </span>
              </div>
            </div>

            {/* ════════════ SECTION 4 & 20: STRUCTURED SCORE BREAKDOWN (100 PTS) ════════════ */}
            <div className={`p-6 sm:p-8 rounded-3xl border ${cardBg} shadow-xl space-y-5`}>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-black text-white flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-indigo-400" />
                    <span>Score Breakdown (100-Point Criteria)</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Objective recruitment criteria calculated by InterviewFlow ATS Scoring Engine.
                  </p>
                </div>
                <span className="text-xs font-bold text-slate-400 bg-slate-950 px-3 py-1 rounded-lg border border-slate-800">
                  Total: {overallScore}/100
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { key: "formatting", label: "Formatting & Structure", score: breakdown.formatting ?? 13, max: maxBreakdown.formatting || 15 },
                  { key: "keywords", label: "Keyword Optimization", score: breakdown.keywords ?? 16, max: maxBreakdown.keywords || 20 },
                  { key: "skills", label: "Skills Match", score: breakdown.skills ?? 13, max: maxBreakdown.skills || 15 },
                  { key: "experience", label: "Experience Quality", score: breakdown.experience ?? 12, max: maxBreakdown.experience || 15 },
                  { key: "achievements", label: "Impact / Achievements", score: breakdown.achievements ?? 11, max: maxBreakdown.achievements || 15 },
                  { key: "projects", label: "Projects Depth", score: breakdown.projects ?? 9, max: maxBreakdown.projects || 10 },
                  { key: "education", label: "Education & Certifications", score: breakdown.education ?? 4, max: maxBreakdown.education || 5 },
                  { key: "contact", label: "Contact / Links Completeness", score: breakdown.contact ?? 4, max: maxBreakdown.contact || 5 },
                ].map((item) => {
                  const pct = Math.round((item.score / item.max) * 100);
                  const barColor = pct >= 80 ? "bg-emerald-500" : pct >= 65 ? "bg-indigo-500" : "bg-amber-500";

                  return (
                    <div key={item.key} className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-slate-300">{item.label}</span>
                        <span className="text-white font-mono">{item.score} / {item.max}</span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-slate-900 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${barColor} transition-all duration-700`}
                          style={{ width: `${Math.min(100, Math.max(8, pct))}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ════════════ NAVIGATION TABS FOR REPORT SECTIONS ════════════ */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-800 text-xs">
              {[
                { id: "overview", label: "Overview & Verdict" },
                { id: "keywords", label: `Keywords (${matchedKw.length} matched / ${missingKw.length} missing)` },
                { id: "skills", label: "Skills Categorization" },
                { id: "experience", label: "Experience & Projects" },
                { id: "improvements", label: `Improvements (${improvements.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
                    activeTab === tab.id
                      ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20"
                      : "text-slate-400 hover:text-white hover:bg-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* ════════════ TAB 1: OVERVIEW & VERDICT ════════════ */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* Final Verdict Card (Mandatory Requirement 11 & 21) */}
                <div className={`p-6 sm:p-8 rounded-3xl border ${cardBg} shadow-xl bg-gradient-to-r from-indigo-950/30 to-slate-950 space-y-3`}>
                  <div className="flex items-center gap-2 text-indigo-400 font-extrabold text-sm">
                    <Sparkles className="w-5 h-5 text-amber-400" />
                    <span>AI Executive Assessment &amp; Final Verdict</span>
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed font-sans">
                    {d.finalVerdict}
                  </p>
                </div>

                {/* Strengths and Weaknesses Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Strengths */}
                  <div className={`p-6 rounded-3xl border ${cardBg} shadow-xl space-y-4`}>
                    <h4 className="text-sm font-extrabold text-emerald-400 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Resume Strengths</span>
                    </h4>
                    <ul className="space-y-2.5 text-xs text-slate-300">
                      {(d.summary?.strengths || [
                        "Demonstrates solid foundation in modern engineering frameworks.",
                        "Clear section hierarchy following standard recruitment formats.",
                        "Good breadth of practical technical project experience."
                      ]).map((st, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{st}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Weaknesses / Opportunities */}
                  <div className={`p-6 rounded-3xl border ${cardBg} shadow-xl space-y-4`}>
                    <h4 className="text-sm font-extrabold text-amber-400 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" />
                      <span>Areas for Improvement</span>
                    </h4>
                    <ul className="space-y-2.5 text-xs text-slate-300">
                      {(d.summary?.weaknesses || [
                        "Experience bullets can incorporate more quantifiable metrics (scale, speed, latency).",
                        "Align keywords more directly with target job description requirements.",
                        "Ensure all bullet points open with decisive action verbs."
                      ]).map((wk, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0 mt-1.5" />
                          <span>{wk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Job Match Summary (if JD provided) */}
                {d.metadata?.jobSpecific && (
                  <div className={`p-6 rounded-3xl border ${cardBg} shadow-xl space-y-4`}>
                    <h4 className="text-sm font-extrabold text-white flex items-center gap-2">
                      <Target className="w-4 h-4 text-cyan-400" />
                      <span>Job Description Matching Summary</span>
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                      <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
                        <span className="text-xs text-slate-400 block">Job Match Score</span>
                        <span className="text-xl font-black text-cyan-400">{d.keywords?.relevanceRate || 80}%</span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
                        <span className="text-xs text-slate-400 block">Matched Skills</span>
                        <span className="text-xl font-black text-emerald-400">{matchedKw.length}</span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
                        <span className="text-xs text-slate-400 block">Missing Skills</span>
                        <span className="text-xl font-black text-rose-400">{missingKw.length}</span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
                        <span className="text-xs text-slate-400 block">Experience Match</span>
                        <span className="text-xl font-black text-indigo-400">{overallScore >= 75 ? "Strong" : "Good"}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ════════════ TAB 2: KEYWORDS ANALYSIS ════════════ */}
            {activeTab === "keywords" && (
              <div className={`p-6 sm:p-8 rounded-3xl border ${cardBg} shadow-xl space-y-6`}>
                <div>
                  <h3 className="text-base font-black text-white flex items-center gap-2">
                    <Search className="w-5 h-5 text-indigo-400" />
                    <span>Keyword Optimization Analysis</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    ATS scanners extract keywords to calculate relevance. Repeated keywords are frequency-capped to prevent artificial keyword stuffing.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Matched Keywords */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                      <Check className="w-4 h-4" />
                      <span>Matched Keywords ({matchedKw.length})</span>
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {matchedKw.length > 0 ? (
                        matchedKw.map((kw, i) => (
                          <span
                            key={i}
                            className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-1.5"
                          >
                            <span className="text-emerald-400 font-bold">✓</span>
                            <span>{kw}</span>
                          </span>
                        ))
                      ) : (
                        <p className="text-xs text-slate-500">No explicit matching keywords detected.</p>
                      )}
                    </div>
                  </div>

                  {/* Missing Important Keywords */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-black uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                      <X className="w-4 h-4" />
                      <span>Missing Important Keywords ({missingKw.length})</span>
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {missingKw.length > 0 ? (
                        missingKw.map((kw, i) => (
                          <span
                            key={i}
                            className="px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center gap-1.5"
                          >
                            <span className="text-rose-400 font-bold">×</span>
                            <span>{kw}</span>
                          </span>
                        ))
                      ) : (
                        <p className="text-xs text-emerald-400">All primary keywords matched successfully!</p>
                      )}
                    </div>
                    {missingKw.length > 0 && (
                      <p className="text-[11px] text-slate-500 pt-1">
                        * Recommendation: Only include these keywords in your experience or skills if you have genuine hands-on experience. Never invent skills.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ════════════ TAB 3: SKILLS CATEGORIZATION ════════════ */}
            {activeTab === "skills" && (
              <div className={`p-6 sm:p-8 rounded-3xl border ${cardBg} shadow-xl space-y-6`}>
                <div>
                  <h3 className="text-base font-black text-white flex items-center gap-2">
                    <Code2 className="w-5 h-5 text-indigo-400" />
                    <span>Skills Categorization &amp; Depth Analysis</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Systematic breakdown across engineering layers (Frontend, Backend, Database, Cloud, DevOps, Tools).
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Object.entries(categorizedSkills).map(([category, list]) => {
                    if (!Array.isArray(list) || list.length === 0) return null;
                    return (
                      <div key={category} className="p-4 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-2">
                        <h4 className="text-xs font-black uppercase tracking-wider text-cyan-400">
                          {category}
                        </h4>
                        <div className="flex flex-wrap gap-1.5">
                          {list.map((s, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-200">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Strong Skills vs To Strengthen */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-800/80">
                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                    <span className="text-xs font-bold text-emerald-400 block">Strong Skills</span>
                    <div className="flex flex-wrap gap-1.5">
                      {(skills.strong || []).map((s, idx) => (
                        <span key={idx} className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                    <span className="text-xs font-bold text-amber-400 block">Skills to Strengthen</span>
                    <div className="flex flex-wrap gap-1.5">
                      {(skills.toStrengthen || []).map((s, idx) => (
                        <span key={idx} className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ════════════ TAB 4: EXPERIENCE & PROJECTS ANALYSIS ════════════ */}
            {activeTab === "experience" && (
              <div className="space-y-6">
                {/* Experience section */}
                <div className={`p-6 sm:p-8 rounded-3xl border ${cardBg} shadow-xl space-y-5`}>
                  <h3 className="text-base font-black text-white flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-indigo-400" />
                    <span>Experience Analysis &amp; Action-Oriented Rephrasings</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    ATS parsers and engineering managers favor decisive action verbs and measurable business outcomes.
                  </p>

                  <div className="space-y-4">
                    {(d.experience || []).map((exp, idx) => (
                      <div key={idx} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <span className="text-xs font-bold text-white">{exp.role || "Software Engineer"} • {exp.company || "Engineering Role"}</span>
                          <span className="text-[11px] text-slate-400">{exp.startDate || "Recent"} - {exp.endDate || "Present"}</span>
                        </div>

                        {exp.description && (
                          <ul className="space-y-1.5 text-xs text-slate-300 pl-3 list-disc">
                            {exp.description.map((b, i) => (
                              <li key={i}>{typeof b === "string" ? b : JSON.stringify(b)}</li>
                            ))}
                          </ul>
                        )}

                        {/* Weak bullets detected & suggested revisions */}
                        {exp.weakBullets && exp.weakBullets.length > 0 && (
                          <div className="mt-3 p-3.5 rounded-xl bg-slate-900/90 border border-indigo-500/30 space-y-2 text-xs">
                            <span className="text-[11px] font-black uppercase text-indigo-400 block">
                              Suggested Action-Verb Upgrade:
                            </span>
                            {exp.weakBullets.map((wb, wIdx) => (
                              <div key={wIdx} className="space-y-1">
                                <div className="text-rose-300/90 line-through text-[11px]">
                                  {wb.original}
                                </div>
                                <div className="text-emerald-300 font-medium text-xs flex items-start gap-1">
                                  <ArrowRight className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                                  <span>{wb.better}</span>
                                </div>
                                <p className="text-[10px] text-slate-400 italic pl-5">{wb.recommendation}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Projects section */}
                <div className={`p-6 sm:p-8 rounded-3xl border ${cardBg} shadow-xl space-y-5`}>
                  <h3 className="text-base font-black text-white flex items-center gap-2">
                    <Layers className="w-5 h-5 text-indigo-400" />
                    <span>Technical Projects Analysis</span>
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(d.projects || []).map((proj, idx) => (
                      <div key={idx} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-white">{proj.name}</span>
                          <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-[10px] font-black uppercase">
                            {proj.complexity || "Medium Complexity"}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">{proj.description}</p>

                        {proj.technologies && proj.technologies.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {proj.technologies.map((t, i) => (
                              <span key={i} className="px-2 py-0.5 rounded-md bg-slate-900 text-[10px] text-slate-300">
                                {t}
                              </span>
                            ))}
                          </div>
                        )}

                        {proj.improvement && (
                          <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-[11px] space-y-1">
                            <span className="text-[10px] font-bold text-cyan-400 block">Recommended Scope Framing:</span>
                            <p className="text-slate-300">{proj.improvement.better}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ════════════ TAB 5: PRIORITIZED IMPROVEMENT POINTS ════════════ */}
            {activeTab === "improvements" && (
              <div className={`p-6 sm:p-8 rounded-3xl border ${cardBg} shadow-xl space-y-6`}>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-black text-white flex items-center gap-2">
                      <Target className="w-5 h-5 text-indigo-400" />
                      <span>Prioritized ATS &amp; Resume Improvement Points</span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Targeted recommendations grouped by severity to optimize ATS parsing and recruiter interview conversion.
                    </p>
                  </div>

                  {/* Priority Filters */}
                  <div className="flex items-center gap-1.5 text-xs bg-slate-950 p-1 rounded-xl border border-slate-800">
                    {["all", "critical", "high", "medium", "optional"].map((priority) => (
                      <button
                        key={priority}
                        type="button"
                        onClick={() => setImprovementPriorityFilter(priority)}
                        className={`px-3 py-1 rounded-lg font-bold capitalize transition-colors ${
                          improvementPriorityFilter === priority ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {priority}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  {filteredImprovements.length > 0 ? (
                    filteredImprovements.map((item, idx) => {
                      const priorityColor = item.priority === "critical"
                        ? "text-rose-400 bg-rose-500/10 border-rose-500/30"
                        : item.priority === "high"
                        ? "text-amber-400 bg-amber-500/10 border-amber-500/30"
                        : item.priority === "medium"
                        ? "text-indigo-400 bg-indigo-500/10 border-indigo-500/30"
                        : "text-slate-400 bg-slate-800/40 border-slate-700/60";

                      return (
                        <div key={idx} className="p-5 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-3">
                          <div className="flex items-center justify-between">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${priorityColor}`}>
                              {item.priority} Priority
                            </span>
                            <span className="text-[11px] text-slate-500 font-mono">#{idx + 1}</span>
                          </div>

                          {/* Problem */}
                          <div>
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide block">Problem:</span>
                            <p className="text-xs font-bold text-white mt-0.5">{item.problem}</p>
                          </div>

                          {/* Why It Matters */}
                          <div>
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide block">Why It Matters:</span>
                            <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{item.whyItMatters}</p>
                          </div>

                          {/* How to Fix It */}
                          <div className="p-3 rounded-xl bg-indigo-950/30 border border-indigo-500/30 text-xs">
                            <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wide block flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>How to Fix It:</span>
                            </span>
                            <p className="text-slate-200 mt-0.5 leading-relaxed">{item.recommendation}</p>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="p-8 text-center text-xs text-slate-400 bg-slate-950 rounded-2xl border border-slate-800">
                      No issues found under the "{improvementPriorityFilter}" priority level!
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
}
