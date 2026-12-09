"use client";

import { useState } from "react";
import {
  Building2, UserCog, Briefcase, Code2, Bug, ShieldAlert, Activity,
  Users, ShieldCheck, Clock, CheckCircle2, XCircle, ChevronRight,
  TrendingUp, Zap, Database, Server, Cpu, Video, Send, Eye,
  AlertTriangle, ArrowUpRight, Check, RefreshCw, Bot, Sparkles
} from "lucide-react";
import { useTheme } from "@/custom_hook/UseTheme";

export default function SuperAdminOverviewHome({
  user,
  companies = [],
  interviewers = [],
  candidates = [],
  questionsCount = 0,
  bugs = [],
  sessionsList = [],
  monitoringData = null,
  onNavigateSection,
  onOpenDetailModal,
  onOpenConfirmModal,
  onRefresh,
  loading = false,
}) {
  const { isDark } = useTheme();

  const cardBg = isDark
    ? "bg-zinc-950 border-white/10"
    : "bg-white border-zinc-200 shadow-sm";
  const innerCardBg = isDark
    ? "bg-zinc-900/60 border-white/10"
    : "bg-zinc-50 border-zinc-200";
  const textPrimary = isDark ? "text-zinc-50" : "text-zinc-950";
  const textSecondary = isDark ? "text-zinc-400" : "text-zinc-600";
  const dividerCls = isDark ? "border-white/10" : "border-zinc-200";
  const divideCls = isDark ? "divide-white/10" : "divide-zinc-200";
  const iconBoxCls = isDark
    ? "bg-white/10 text-zinc-200 border-white/15 group-hover:bg-white group-hover:text-black"
    : "bg-zinc-100 text-zinc-800 border-zinc-200 group-hover:bg-zinc-950 group-hover:text-white";
  const pillCls = isDark
    ? "border-white/15 bg-white/10 text-zinc-200"
    : "border-zinc-300 bg-zinc-100 text-zinc-800";

  // Counts & Filterings
  const pendingCompanies = companies.filter((c) => {
    const isAct = c.isActive === true || c.isActive === 1 || c.companyProfile?.isVerified === true || c.companyProfile?.isVerified === 1;
    return !isAct;
  });

  const pendingInterviewers = interviewers.filter((i) => {
    return i.isActive === false || i.isActive === 0 || i.interviewerProfile?.isVerified === false || i.interviewerProfile?.isVerified === 0;
  });

  const activeCompaniesCount = companies.length - pendingCompanies.length;
  const activeInterviewersCount = interviewers.length - pendingInterviewers.length;
  const openBugsCount = bugs.filter((b) => b.status === "open" || b.status === "in_progress" || b.status === "pending").length;

  const appCpu = monitoringData?.application?.cpu || monitoringData?.process?.cpu || { percent: 0, status: "HEALTHY" };
  const appMemory = monitoringData?.application?.memory || monitoringData?.process?.memory || { rss: 0, heapUsed: 0, heapTotal: 0, rssFormatted: "0 MB", heapUsagePercentage: 0 };
  const perf = monitoringData?.performance?.summary || { avgResponseTimeMs: 0, overallSuccessRate: "100%" };
  const health = monitoringData?.health || { status: "healthy", services: { database: "up", api: "up", filesystem: "up" } };
  const business = monitoringData?.business || {};

  return (
    <div className="space-y-6">
      {/* ════════════ 1. WELCOME HERO BANNER ════════════ */}
      <div
        className={`p-6 sm:p-7 rounded-2xl border shadow-sm relative overflow-hidden ${
          isDark
            ? "bg-zinc-950 border-white/10"
            : "bg-zinc-50 border-zinc-200"
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className={`text-[11px] px-2.5 py-0.5 rounded-full border font-bold uppercase tracking-wider ${pillCls}`}>
                Super Admin Master Control
              </span>
              <span className={`flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                isDark ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" : "bg-emerald-50 text-emerald-700 border-emerald-200"
              }`}>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                Live Systems Healthy
              </span>
            </div>
            <h1 className={`text-xl sm:text-2xl font-black tracking-tight ${textPrimary}`}>
              Welcome back, {user?.fullName || user?.username || "Super Administrator"}
            </h1>
            <p className={`text-xs max-w-2xl ${textSecondary}`}>
              Complete platform overview: manage company onboarding, interviewer approvals, candidate pool, question bank, security sessions, and real-time infrastructure telemetry.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={onRefresh}
              disabled={loading}
              className={`flex items-center gap-2 text-xs font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer ${
                isDark
                  ? "bg-white text-black hover:bg-zinc-200"
                  : "bg-zinc-950 text-white hover:bg-zinc-800"
              }`}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              Refresh Dashboard
            </button>
          </div>
        </div>

        {/* Quick Highlights Bar */}
        <div className={`mt-5 pt-4 border-t ${dividerCls} grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs`}>
          <div>
            <span className={`block text-[11px] font-medium ${textSecondary}`}>Total Platform Users</span>
            <span className={`font-black text-lg ${textPrimary}`}>
              {companies.length + interviewers.length + candidates.length}
            </span>
          </div>
          <div>
            <span className={`block text-[11px] font-medium ${textSecondary}`}>Pending Approvals</span>
            <span className={`font-black text-lg ${textPrimary}`}>
              {pendingCompanies.length + pendingInterviewers.length}
            </span>
          </div>
          <div>
            <span className={`block text-[11px] font-medium ${textSecondary}`}>Active Sessions</span>
            <span className={`font-black text-lg font-mono ${textPrimary}`}>
              {sessionsList.length}
            </span>
          </div>
          <div>
            <span className={`block text-[11px] font-medium ${textSecondary}`}>Open Bug Reports</span>
            <span className={`font-black text-lg ${openBugsCount > 0 ? "text-rose-500" : textPrimary}`}>
              {openBugsCount}
            </span>
          </div>
        </div>
      </div>

      {/* ════════════ 2. 8 CORE PLATFORM KPIS GRID ════════════ */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className={`text-xs font-extrabold uppercase tracking-wider flex items-center gap-2 ${textSecondary}`}>
            <TrendingUp className="h-3.5 w-3.5" />
            Platform Core Metrics &amp; Modules
          </h2>
          <span className={`text-[11px] ${textSecondary}`}>Click any card for full management</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* AI Interview Operations Card */}
          <div
            onClick={() => onNavigateSection("ai-interviews")}
            className={`p-5 rounded-2xl border ${cardBg} hover:border-zinc-400 cursor-pointer transition-all hover:scale-[1.01] space-y-3 group`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${textSecondary}`}>
                <Sparkles className="w-3 h-3" />
                AI Interview Hub
              </span>
              <div className={`p-2 rounded-xl border transition-colors ${iconBoxCls}`}>
                <Bot className="h-4 w-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <p className={`text-2xl font-black truncate ${textPrimary}`}>{user?.fullName || "AI Engine"}</p>
              <span className={`text-xs font-bold shrink-0 ${isDark ? "text-emerald-400" : "text-emerald-600"}`}>Live AI</span>
            </div>
            <div className={`flex items-center justify-between text-[11px] pt-2 border-t ${dividerCls} ${textSecondary}`}>
              <span>CV-Based Technical Audits</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>

          {/* Companies Card */}
          <div
            onClick={() => onNavigateSection("companies")}
            className={`p-5 rounded-2xl border ${cardBg} hover:border-zinc-400 cursor-pointer transition-all hover:scale-[1.01] space-y-3 group`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-bold uppercase tracking-wider ${textSecondary}`}>Hiring Companies</span>
              <div className={`p-2 rounded-xl border transition-colors ${iconBoxCls}`}>
                <Building2 className="h-4 w-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <p className={`text-3xl font-black ${textPrimary}`}>{companies.length}</p>
              <span className={`text-xs font-bold ${textSecondary}`}>{pendingCompanies.length} Pending</span>
            </div>
            <div className={`flex items-center justify-between text-[11px] pt-2 border-t ${dividerCls} ${textSecondary}`}>
              <span>{activeCompaniesCount} Active &amp; Verified</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>

          {/* Interviewers Card */}
          <div
            onClick={() => onNavigateSection("interviewers")}
            className={`p-5 rounded-2xl border ${cardBg} hover:border-zinc-400 cursor-pointer transition-all hover:scale-[1.01] space-y-3 group`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-bold uppercase tracking-wider ${textSecondary}`}>Technical Interviewers</span>
              <div className={`p-2 rounded-xl border transition-colors ${iconBoxCls}`}>
                <UserCog className="h-4 w-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <p className={`text-3xl font-black ${textPrimary}`}>{interviewers.length}</p>
              <span className={`text-xs font-bold ${textSecondary}`}>{activeInterviewersCount} Active</span>
            </div>
            <div className={`flex items-center justify-between text-[11px] pt-2 border-t ${dividerCls} ${textSecondary}`}>
              <span>{pendingInterviewers.length} Pending Review</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>

          {/* Candidates Card */}
          <div
            onClick={() => onNavigateSection("candidates")}
            className={`p-5 rounded-2xl border ${cardBg} hover:border-zinc-400 cursor-pointer transition-all hover:scale-[1.01] space-y-3 group`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-bold uppercase tracking-wider ${textSecondary}`}>Candidate Talent Pool</span>
              <div className={`p-2 rounded-xl border transition-colors ${iconBoxCls}`}>
                <Briefcase className="h-4 w-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <p className={`text-3xl font-black ${textPrimary}`}>{candidates.length}</p>
              <span className={`text-xs font-bold ${isDark ? "text-emerald-400" : "text-emerald-600"}`}>100% Verified</span>
            </div>
            <div className={`flex items-center justify-between text-[11px] pt-2 border-t ${dividerCls} ${textSecondary}`}>
              <span>Candidate Profiles</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>

          {/* DSA Questions Card */}
          <div
            onClick={() => onNavigateSection("questions")}
            className={`p-5 rounded-2xl border ${cardBg} hover:border-zinc-400 cursor-pointer transition-all hover:scale-[1.01] space-y-3 group`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-bold uppercase tracking-wider ${textSecondary}`}>DSA Question Bank</span>
              <div className={`p-2 rounded-xl border transition-colors ${iconBoxCls}`}>
                <Code2 className="h-4 w-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <p className={`text-3xl font-black ${textPrimary}`}>{questionsCount}</p>
              <span className={`text-xs font-bold ${textSecondary}`}>Curated</span>
            </div>
            <div className={`flex items-center justify-between text-[11px] pt-2 border-t ${dividerCls} ${textSecondary}`}>
              <span>Interview Problem Sets</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>

          {/* Bug Reports Card */}
          <div
            onClick={() => onNavigateSection("bugs")}
            className={`p-5 rounded-2xl border ${cardBg} hover:border-zinc-400 cursor-pointer transition-all hover:scale-[1.01] space-y-3 group`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-bold uppercase tracking-wider ${textSecondary}`}>Bug Reports</span>
              <div className={`p-2 rounded-xl border transition-colors ${iconBoxCls}`}>
                <Bug className="h-4 w-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <p className={`text-3xl font-black ${textPrimary}`}>{bugs.length}</p>
              <span className={`text-xs font-bold ${openBugsCount > 0 ? "text-rose-500" : textSecondary}`}>
                {openBugsCount} Open
              </span>
            </div>
            <div className={`flex items-center justify-between text-[11px] pt-2 border-t ${dividerCls} ${textSecondary}`}>
              <span>Triage &amp; Resolution</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>

          {/* Login Sessions Card */}
          <div
            onClick={() => onNavigateSection("sessions")}
            className={`p-5 rounded-2xl border ${cardBg} hover:border-zinc-400 cursor-pointer transition-all hover:scale-[1.01] space-y-3 group`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-bold uppercase tracking-wider ${textSecondary}`}>Security &amp; Sessions</span>
              <div className={`p-2 rounded-xl border transition-colors ${iconBoxCls}`}>
                <ShieldAlert className="h-4 w-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <p className={`text-3xl font-black ${textPrimary}`}>{sessionsList.length}</p>
              <span className={`text-xs font-bold ${textSecondary}`}>Audit Trails</span>
            </div>
            <div className={`flex items-center justify-between text-[11px] pt-2 border-t ${dividerCls} ${textSecondary}`}>
              <span>Device &amp; IP Audits</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>

          {/* Interview Pipeline Card */}
          <div
            onClick={() => onNavigateSection("monitoring")}
            className={`p-5 rounded-2xl border ${cardBg} hover:border-zinc-400 cursor-pointer transition-all hover:scale-[1.01] space-y-3 group`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-bold uppercase tracking-wider ${textSecondary}`}>Interview Pipeline</span>
              <div className={`p-2 rounded-xl border transition-colors ${iconBoxCls}`}>
                <Video className="h-4 w-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <p className={`text-3xl font-black ${textPrimary}`}>{business.interviews?.total || 0}</p>
              <span className={`text-xs font-bold ${textSecondary}`}>{business.interviews?.completed || 0} Done</span>
            </div>
            <div className={`flex items-center justify-between text-[11px] pt-2 border-t ${dividerCls} ${textSecondary}`}>
              <span>{business.interviews?.pending || 0} Pending Matching</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>

          {/* System Telemetry SLA Card */}
          <div
            onClick={() => onNavigateSection("monitoring")}
            className={`p-5 rounded-2xl border ${cardBg} hover:border-zinc-400 cursor-pointer transition-all hover:scale-[1.01] space-y-3 group`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-bold uppercase tracking-wider ${textSecondary}`}>Platform Availability</span>
              <div className={`p-2 rounded-xl border transition-colors ${iconBoxCls}`}>
                <Activity className="h-4 w-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <p className={`text-3xl font-black ${textPrimary}`}>99.9%</p>
              <span className={`text-xs font-bold ${isDark ? "text-emerald-400" : "text-emerald-600"}`}>All Up</span>
            </div>
            <div className={`flex items-center justify-between text-[11px] pt-2 border-t ${dividerCls} ${textSecondary}`}>
              <span>{perf.avgResponseTimeMs}ms Avg Latency</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>
        </div>
      </div>

      {/* ════════════ 3. LIVE INFRASTRUCTURE TELEMETRY ROW ════════════ */}
      <div className={`p-6 rounded-2xl border ${cardBg} space-y-4`}>
        <div className={`flex items-center justify-between pb-3 border-b ${dividerCls} flex-wrap gap-2`}>
          <div className="flex items-center gap-2">
            <Zap className={`h-4 w-4 ${textPrimary}`} />
            <h3 className={`font-extrabold text-sm ${textPrimary}`}>Live Infrastructure &amp; Observability Pulse</h3>
          </div>
          <button
            onClick={() => onNavigateSection("monitoring")}
            className={`text-xs font-bold hover:underline flex items-center gap-1 cursor-pointer ${textPrimary}`}
          >
            Open Full Observability Hub <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Node.js Application CPU */}
          <div className={`p-4 rounded-xl border space-y-2 ${innerCardBg}`}>
            <div className="flex justify-between items-center text-xs">
              <span className={`flex items-center gap-1.5 ${textSecondary}`}><Cpu className="h-3.5 w-3.5" /> App CPU</span>
              <span className={`font-bold text-[11px] ${isDark ? "text-emerald-400" : "text-emerald-600"}`}>{appCpu.status || "HEALTHY"}</span>
            </div>
            <p className={`text-xl font-black font-mono ${textPrimary}`}>{appCpu.percent !== undefined ? `${appCpu.percent}%` : "0%"}</p>
            <div className={`h-1.5 w-full rounded-full overflow-hidden ${isDark ? "bg-white/10" : "bg-zinc-200"}`}>
              <div className={`h-full rounded-full ${isDark ? "bg-white" : "bg-zinc-950"}`} style={{ width: `${Math.min(100, Math.max(5, appCpu.percent || 5))}%` }} />
            </div>
          </div>

          {/* Node.js Application RAM (RSS) */}
          <div className={`p-4 rounded-xl border space-y-2 ${innerCardBg}`}>
            <div className="flex justify-between items-center text-xs">
              <span className={`flex items-center gap-1.5 ${textSecondary}`}><Server className="h-3.5 w-3.5" /> App RAM</span>
              <span className={`text-[11px] font-mono ${textSecondary}`}>Heap: {appMemory.heapUsed} MB</span>
            </div>
            <p className={`text-xl font-black font-mono ${textPrimary}`}>{appMemory.rss} <span className={`text-xs font-sans ${textSecondary}`}>MB (RSS)</span></p>
            <div className={`h-1.5 w-full rounded-full overflow-hidden ${isDark ? "bg-white/10" : "bg-zinc-200"}`}>
              <div className={`h-full rounded-full ${isDark ? "bg-white" : "bg-zinc-950"}`} style={{ width: `${Math.min(100, Math.max(5, appMemory.heapUsagePercentage || 5))}%` }} />
            </div>
          </div>

          {/* MySQL Health */}
          <div className={`p-4 rounded-xl border space-y-2 ${innerCardBg}`}>
            <div className="flex justify-between items-center text-xs">
              <span className={`flex items-center gap-1.5 ${textSecondary}`}><Database className="h-3.5 w-3.5" /> MySQL DB</span>
              <span className={`font-bold text-[11px] ${isDark ? "text-emerald-400" : "text-emerald-600"}`}>Connected</span>
            </div>
            <p className={`text-xl font-black ${textPrimary}`}>
              {health.services?.database === "up" ? "ACTIVE" : "DOWN"}
            </p>
            <span className={`text-[11px] font-mono ${textSecondary}`}>Sequelize Pool Ready</span>
          </div>

          {/* API Latency */}
          <div className={`p-4 rounded-xl border space-y-2 ${innerCardBg}`}>
            <div className="flex justify-between items-center text-xs">
              <span className={`flex items-center gap-1.5 ${textSecondary}`}><Activity className="h-3.5 w-3.5" /> API Gateway</span>
              <span className={`font-bold text-[11px] ${isDark ? "text-emerald-400" : "text-emerald-600"}`}>{perf.overallSuccessRate}</span>
            </div>
            <p className={`text-xl font-black ${textPrimary}`}>{perf.avgResponseTimeMs} ms</p>
            <span className={`text-[11px] ${textSecondary}`}>Avg Global Latency</span>
          </div>
        </div>
      </div>

      {/* ════════════ 4. PENDING ACTION QUEUE: COMPANIES & INTERVIEWERS ════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Companies Queue */}
        <div className={`p-6 rounded-2xl border ${cardBg} space-y-4`}>
          <div className={`flex items-center justify-between pb-3 border-b ${dividerCls}`}>
            <div className="flex items-center gap-2">
              <Clock className={`h-4 w-4 ${textPrimary}`} />
              <h3 className={`font-extrabold text-sm ${textPrimary}`}>Pending Company Approvals ({pendingCompanies.length})</h3>
            </div>
            <button
              onClick={() => onNavigateSection("companies")}
              className={`text-xs hover:underline font-bold cursor-pointer ${textPrimary}`}
            >
              View All
            </button>
          </div>

          <div className={`divide-y ${divideCls} text-xs`}>
            {pendingCompanies.length ? (
              pendingCompanies.slice(0, 4).map((c) => {
                const compName = c.companyProfile?.companyName || c.firstName || c.email || "Unnamed Company";
                const isDoc = c.companyProfile?.documentUrl || c.companyProfile?.verificationDoc;
                return (
                  <div key={c.userId} className="py-3 flex items-center justify-between gap-3">
                    <div className="space-y-0.5 min-w-0 flex-1">
                      <p className={`font-bold truncate ${textPrimary}`}>{compName}</p>
                      <p className={`text-[11px] truncate ${textSecondary}`}>{c.email}</p>
                      {isDoc && (
                        <span className={`inline-block text-[10px] px-2 py-0.5 rounded border ${pillCls}`}>
                          Document Uploaded
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => onOpenDetailModal(c)}
                        className={`p-1.5 rounded-lg border cursor-pointer ${isDark ? "bg-white/5 hover:bg-white/10 text-zinc-300 border-white/10" : "bg-zinc-100 hover:bg-zinc-200 text-zinc-700 border-zinc-200"}`}
                        title="View Details"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => onOpenConfirmModal("approve-company", c)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/30 text-[11px] cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => onOpenConfirmModal("reject-company", c)}
                        className="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-600 dark:text-rose-400 font-bold border border-rose-500/30 text-[11px] cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className={`py-6 text-center flex items-center justify-center gap-2 ${textSecondary}`}>
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> All company registration requests are verified.
              </div>
            )}
          </div>
        </div>

        {/* Pending Interviewers Queue */}
        <div className={`p-6 rounded-2xl border ${cardBg} space-y-4`}>
          <div className={`flex items-center justify-between pb-3 border-b ${dividerCls}`}>
            <div className="flex items-center gap-2">
              <UserCog className={`h-4 w-4 ${textPrimary}`} />
              <h3 className={`font-extrabold text-sm ${textPrimary}`}>Pending Interviewer Approvals ({pendingInterviewers.length})</h3>
            </div>
            <button
              onClick={() => onNavigateSection("interviewers")}
              className={`text-xs hover:underline font-bold cursor-pointer ${textPrimary}`}
            >
              View All
            </button>
          </div>

          <div className={`divide-y ${divideCls} text-xs`}>
            {pendingInterviewers.length ? (
              pendingInterviewers.slice(0, 4).map((i) => {
                const name = i.fullName || i.username || `${i.firstName || ""} ${i.lastName || ""}`.trim() || i.email;
                return (
                  <div key={i.userId} className="py-3 flex items-center justify-between gap-3">
                    <div className="space-y-0.5 min-w-0 flex-1">
                      <p className={`font-bold truncate ${textPrimary}`}>{name}</p>
                      <p className={`text-[11px] truncate ${textSecondary}`}>{i.email}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => onOpenDetailModal(i)}
                        className={`p-1.5 rounded-lg border cursor-pointer ${isDark ? "bg-white/5 hover:bg-white/10 text-zinc-300 border-white/10" : "bg-zinc-100 hover:bg-zinc-200 text-zinc-700 border-zinc-200"}`}
                        title="View Details"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => onOpenConfirmModal("approve-interviewer", i)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/30 text-[11px] cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => onOpenConfirmModal("reject-interviewer", i)}
                        className="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-600 dark:text-rose-400 font-bold border border-rose-500/30 text-[11px] cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className={`py-6 text-center flex items-center justify-center gap-2 ${textSecondary}`}>
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> All interviewer applications are approved.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ════════════ 5. HIRING PIPELINE & PLATFORM RECENT ALERTS ════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Meeting Links & Hiring Pool */}
        <div className={`p-6 rounded-2xl border ${cardBg} space-y-4`}>
          <div className={`flex items-center justify-between pb-3 border-b ${dividerCls}`}>
            <h3 className={`font-extrabold text-sm flex items-center gap-2 ${textPrimary}`}>
              <Video className="h-4 w-4" /> Meeting Links &amp; Video Pool
            </h3>
          </div>
          <div className="space-y-3 text-xs">
            <div className={`flex justify-between py-2 border-b ${dividerCls}`}>
              <span className={textSecondary}>Total Meeting Links</span>
              <span className={`font-bold ${textPrimary}`}>{business.meetingLinks?.total || 0}</span>
            </div>
            <div className={`flex justify-between py-2 border-b ${dividerCls}`}>
              <span className={textSecondary}>Assigned / In Use</span>
              <span className={`font-bold ${textPrimary}`}>{business.meetingLinks?.assigned || 0}</span>
            </div>
            <div className={`flex justify-between py-2 border-b ${dividerCls}`}>
              <span className={textSecondary}>Available Free Pool</span>
              <span className={`font-bold ${isDark ? "text-emerald-400" : "text-emerald-600"}`}>{business.meetingLinks?.available || 0}</span>
            </div>
            <div className={`flex justify-between py-2 border-b ${dividerCls}`}>
              <span className={textSecondary}>Pool Utilization</span>
              <span className={`font-bold font-mono ${textPrimary}`}>{business.meetingLinks?.utilizationRate || "0%"}</span>
            </div>
          </div>
        </div>

        {/* Recent Bug Tickets */}
        <div className={`p-6 rounded-2xl border ${cardBg} space-y-4 lg:col-span-2`}>
          <div className={`flex items-center justify-between pb-3 border-b ${dividerCls}`}>
            <h3 className={`font-extrabold text-sm flex items-center gap-2 ${textPrimary}`}>
              <Bug className="h-4 w-4 text-rose-500" /> Recent Platform Bug Reports &amp; Tickets
            </h3>
            <button
              onClick={() => onNavigateSection("bugs")}
              className={`text-xs hover:underline font-bold cursor-pointer ${textPrimary}`}
            >
              Open Bug Tracker
            </button>
          </div>

          <div className={`divide-y ${divideCls} text-xs`}>
            {bugs.length ? (
              bugs.slice(0, 3).map((b) => (
                <div key={b.id || b.bugId} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className={`font-bold truncate ${textPrimary}`}>{b.title || b.description || "Bug Report"}</p>
                    <p className={`text-[11px] truncate ${textSecondary}`}>Reported by: {b.reportedBy || b.userEmail || "User"}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase shrink-0 ${
                    b.status === "resolved" ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30" :
                    b.status === "in_progress" ? "bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30" :
                    "bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30"
                  }`}>
                    {b.status || "open"}
                  </span>
                </div>
              ))
            ) : (
              <div className={`py-6 text-center ${textSecondary}`}>No bugs reported. Platform running smoothly.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
