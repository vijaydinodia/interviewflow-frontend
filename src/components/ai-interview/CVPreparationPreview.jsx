"use client";

import React, { useState } from "react";
import {
  Sparkles,
  User,
  Briefcase,
  Layers,
  Database,
  Cpu,
  Terminal,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Shield,
  HelpCircle,
  FileText,
  Workflow,
  Check,
  Edit2,
  Code2,
  Calendar,
  Building,
  Target
} from "lucide-react";

export default function CVPreparationPreview({
  analyzedData,
  onProceed,
  onBack,
  isDark = true,
}) {
  const profile = analyzedData?.candidateProfile || {};
  const candidate = profile.candidate || {};
  const technicalProfile = profile.technicalProfile || {};
  const projects = profile.projects || [];
  const weakAreas = profile.potentialWeakAreas || [];
  const roadmap = profile.recommendedInterviewPath || {};
  const stages = roadmap.stages || [];

  const [activeTab, setActiveTab] = useState("overview"); // "overview" | "projects" | "roadmap"
  const [candidateName, setCandidateName] = useState(candidate.name || "Candidate");
  const [isEditingName, setIsEditingName] = useState(false);

  const primarySkills = technicalProfile.primarySkills || [];
  const frameworks = technicalProfile.frameworks || [];
  const databases = technicalProfile.databases || [];
  const tools = technicalProfile.tools || [];
  const experienceList = candidate.experience || [];

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 animate-in fade-in duration-300 pb-12">
      {/* ══════════════ TOP HERO BANNER ══════════════ */}
      <div className="relative rounded-3xl overflow-hidden p-6 sm:p-8 bg-gradient-to-br from-slate-900 via-slate-900 to-[#0c101c] border border-slate-800 shadow-2xl">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              CV Extracted &amp; Interview Prepared
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Personalized Technical Interview Plan
            </h1>
            <p className="text-slate-400 text-sm max-w-2xl leading-relaxed">
              We extracted and verified your background, technologies, and projects from{" "}
              <span className="text-emerald-400 font-semibold">{analyzedData?.resumeFileName || "your uploaded resume"}</span>.
              Sarah Jenkins has designed a custom 6-stage interview blueprint grounded specifically in your claimed experience.
            </p>
          </div>

          {/* Quick Stats Pill */}
          <div className="grid grid-cols-3 gap-3 bg-slate-950/80 border border-slate-800 p-3.5 rounded-2xl w-full sm:w-auto shrink-0 text-center">
            <div className="px-3 py-1">
              <span className="block text-2xl font-black text-white">{primarySkills.length + frameworks.length}</span>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Skills</span>
            </div>
            <div className="px-3 py-1 border-x border-slate-800">
              <span className="block text-2xl font-black text-emerald-400">{projects.length}</span>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Projects</span>
            </div>
            <div className="px-3 py-1">
              <span className="block text-2xl font-black text-purple-400">{stages.length || 6}</span>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Stages</span>
            </div>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-2 mt-6 pt-5 border-t border-slate-800/80">
          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "overview"
                ? "bg-purple-600 text-white shadow-lg shadow-purple-600/30"
                : "bg-slate-800/70 text-slate-400 hover:text-white hover:bg-slate-800"
            }`}
          >
            Candidate Profile &amp; Stack
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("projects")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "projects"
                ? "bg-purple-600 text-white shadow-lg shadow-purple-600/30"
                : "bg-slate-800/70 text-slate-400 hover:text-white hover:bg-slate-800"
            }`}
          >
            Detected Projects ({projects.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("roadmap")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "roadmap"
                ? "bg-purple-600 text-white shadow-lg shadow-purple-600/30"
                : "bg-slate-800/70 text-slate-400 hover:text-white hover:bg-slate-800"
            }`}
          >
            Sarah's Interview Blueprint ({stages.length || 6} Stages)
          </button>
        </div>
      </div>

      {/* ══════════════ TAB 1: OVERVIEW & TECH STACK ══════════════ */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Candidate Info & Work History */}
          <div className="lg:col-span-1 space-y-6">
            {/* Identity Card */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-purple-600/30">
                  {candidateName.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    {isEditingName ? (
                      <input
                        type="text"
                        value={candidateName}
                        onChange={(e) => setCandidateName(e.target.value)}
                        onBlur={() => setIsEditingName(false)}
                        autoFocus
                        className="bg-slate-950 border border-purple-500 rounded px-2 py-0.5 text-sm font-bold text-white w-full"
                      />
                    ) : (
                      <h3 className="text-base font-bold text-white truncate">{candidateName}</h3>
                    )}
                    <button
                      type="button"
                      onClick={() => setIsEditingName(!isEditingName)}
                      className="text-slate-400 hover:text-white p-1"
                      title="Edit name"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-purple-400 font-medium truncate">
                    {candidate.headline || "Software Engineer"}
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-800 text-xs">
                {candidate.yearsOfExperience !== undefined && (
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Experience Level:</span>
                    <span className="font-semibold text-slate-200">
                      {candidate.yearsOfExperience} {candidate.yearsOfExperience === 1 ? "Year" : "Years"}
                    </span>
                  </div>
                )}
                {candidate.location && (
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Location:</span>
                    <span className="font-semibold text-slate-200">{candidate.location}</span>
                  </div>
                )}
                {candidate.email && (
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Email:</span>
                    <span className="font-mono text-slate-300 truncate max-w-[170px]">{candidate.email}</span>
                  </div>
                )}
              </div>

              {candidate.summary && (
                <div className="mt-4 pt-4 border-t border-slate-800">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                    Extracted Summary
                  </span>
                  <p className="text-xs text-slate-300 leading-relaxed italic">
                    "{candidate.summary}"
                  </p>
                </div>
              )}
            </div>

            {/* Extracted Experience / Roles */}
            {experienceList.length > 0 && (
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-xl">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2 mb-4">
                  <Briefcase className="w-4 h-4 text-emerald-400" />
                  Work Experience History
                </h4>
                <div className="space-y-4">
                  {experienceList.slice(0, 3).map((exp, idx) => (
                    <div key={idx} className="pb-3 border-b border-slate-800 last:border-0 last:pb-0">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-bold text-white leading-tight">{exp.role}</span>
                        {exp.duration && (
                          <span className="text-[10px] text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800 shrink-0">
                            {exp.duration}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-purple-400 block mt-0.5 font-medium">{exp.company}</span>
                      {Array.isArray(exp.highlights) && exp.highlights.length > 0 && (
                        <p className="text-xs text-slate-400 mt-1.5 line-clamp-2">
                          • {exp.highlights[0]}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Verified Tech Stack Badges */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-7 shadow-xl backdrop-blur-xl space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Layers className="w-4 h-4 text-purple-400" />
                    Verified Technical Stack from CV
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    These technologies were parsed directly from your resume and will form the core evaluation topics.
                  </p>
                </div>
                <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                </span>
              </div>

              {/* Primary Skills */}
              <div>
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-2.5 flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5 text-purple-400" />
                  Primary Languages &amp; Core Competencies
                </span>
                <div className="flex flex-wrap gap-2">
                  {primarySkills.length > 0 ? (
                    primarySkills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1.5 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-200 text-xs font-semibold shadow-sm"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500">Full Stack Engineering</span>
                  )}
                </div>
              </div>

              {/* Frameworks & Libraries */}
              {frameworks.length > 0 && (
                <div>
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-2.5 flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                    Frameworks &amp; Architecture
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {frameworks.map((fw, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1.5 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-200 text-xs font-semibold"
                      >
                        {fw}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Databases */}
              {databases.length > 0 && (
                <div>
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-2.5 flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-emerald-400" />
                    Databases &amp; Persistence Storage
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {databases.map((db, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 text-xs font-semibold"
                      >
                        {db}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Tools & DevOps */}
              {tools.length > 0 && (
                <div>
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-2.5 flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                    Tools, Cloud &amp; Infrastructure
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {tools.map((t, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-200 text-xs font-semibold"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Identified Technical Claims to Probe */}
            {weakAreas.length > 0 && (
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-xl">
                <div className="flex items-center gap-2 mb-3">
                  <Target className="w-4 h-4 text-amber-400" />
                  <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                    Targeted Verification Topics (Identified by AI)
                  </h4>
                </div>
                <div className="space-y-3">
                  {weakAreas.slice(0, 2).map((item, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs">
                      <span className="font-bold text-amber-200 block mb-1">
                        Claimed on CV: {item.claim}
                      </span>
                      <p className="text-slate-300">
                        <strong className="text-slate-400">Interviewer Probe:</strong> {item.verificationQuestion}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══════════════ TAB 2: DETECTED PROJECTS ══════════════ */}
      {activeTab === "projects" && (
        <div className="space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-xl mb-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Code2 className="w-4 h-4 text-purple-400" />
              Detected Projects from Your Resume ({projects.length})
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Sarah Jenkins will ask you to explain your technical architecture, concurrency choices, and data flow for these projects.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {projects.map((proj, idx) => (
              <div
                key={idx}
                className="bg-slate-900/90 border border-slate-800 hover:border-purple-500/40 transition-all rounded-2xl p-6 shadow-xl flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h4 className="text-base font-bold text-white">{proj.name}</h4>
                    <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-300 text-[11px] font-semibold">
                      {proj.candidateRole || "Lead Developer"}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed mb-4">
                    {proj.description}
                  </p>

                  {proj.architectureHighlights && (
                    <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 mb-4 text-xs">
                      <span className="font-bold text-purple-300 block mb-1">Architecture Claim:</span>
                      <span className="text-slate-400">{proj.architectureHighlights}</span>
                    </div>
                  )}

                  {/* Project Tech Badges */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {(proj.technologies || []).map((t, tIdx) => (
                      <span
                        key={tIdx}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-[11px] font-medium"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Sample Probing Question */}
                {Array.isArray(proj.potentialQuestions) && proj.potentialQuestions.length > 0 && (
                  <div className="pt-3 border-t border-slate-800 text-xs">
                    <span className="font-semibold text-slate-400 block mb-1">Prepared Technical Question:</span>
                    <p className="text-slate-300 italic">
                      "{proj.potentialQuestions[0]}"
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ══════════════ TAB 3: SARAH'S INTERVIEW ROADMAP ══════════════ */}
      {activeTab === "roadmap" && (
        <div className="space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-xl mb-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Workflow className="w-4 h-4 text-purple-400" />
                  Sarah Jenkins's Tailored Interview Plan
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Each stage builds directly on your resume claims, moving from introductory background to deep architecture probes.
                </p>
              </div>
              <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs text-purple-300 font-semibold shrink-0">
                <span>Total 6 Interactive Stages</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {(stages.length > 0 ? stages : [
              { stageNumber: 1, title: "Introduction & Career Path", focus: "Resume overview and primary technologies", sampleQuestion: "Can you briefly introduce yourself and highlight your recent engineering work?" },
              { stageNumber: 2, title: "Project Architecture Deep Dive", focus: `${projects[0]?.name || "Core Project"} high-level architecture`, sampleQuestion: `Walk me through the system design of ${projects[0]?.name || "your main project"}.` },
              { stageNumber: 3, title: "Database & Storage Trade-offs", focus: "Data modeling, schema design, and query optimization", sampleQuestion: "What database choices did you make and what were the engineering trade-offs?" },
              { stageNumber: 4, title: "Concurrency & Performance", focus: "Scaling, latency, caching, and state synchronization", sampleQuestion: "How did you manage high throughput or concurrency challenges?" },
              { stageNumber: 5, title: "Technical Claims Verification", focus: "Edge case handling and deep validation of resume claims", sampleQuestion: "Can you explain how error boundaries and data consistency were maintained?" },
              { stageNumber: 6, title: "Production Incident & Debugging", focus: "Root cause analysis of complex production issues", sampleQuestion: "Describe a difficult production bug you diagnosed and fixed." },
            ]).map((stg, idx) => (
              <div
                key={idx}
                className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-md"
              >
                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center font-black text-purple-400 text-sm shrink-0">
                    {stg.stageNumber || idx + 1}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">{stg.title}</h4>
                    <span className="text-xs text-purple-400 font-medium block mt-0.5">
                      Focus: {stg.focus}
                    </span>
                    {stg.sampleQuestion && (
                      <p className="text-xs text-slate-400 mt-1.5 italic">
                        "{stg.sampleQuestion}"
                      </p>
                    )}
                  </div>
                </div>

                <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full shrink-0">
                  Ready to Probe
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ══════════════ ACTION BAR ══════════════ */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-2xl backdrop-blur-xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="w-full sm:w-auto px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Re-Upload Different Resume
        </button>

        <button
          type="button"
          onClick={() => onProceed({ candidateName })}
          className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm flex items-center justify-center gap-2.5 shadow-xl shadow-purple-600/25 transition-all active:scale-95 cursor-pointer"
        >
          <span>Confirm &amp; Proceed to Device Check</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
