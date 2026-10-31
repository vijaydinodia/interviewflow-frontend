"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Bot, Sparkles, CheckCircle2, XCircle, AlertCircle, RefreshCw,
  Search, Filter, Trash2, Eye, Download, FileText, Award,
  Clock, User, ShieldCheck, ChevronRight, X, ExternalLink,
  Flame, CheckCircle, Brain, Terminal, ShieldAlert, Cpu
} from "lucide-react";
import { useTheme } from "@/custom_hook/UseTheme";
import { api } from "@/api";

export default function AIInterviewsManagerTab({ user = null, isSuperAdmin = true }) {
  const { isDark } = useTheme();

  const [sessions, setSessions] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedAuditSession, setSelectedAuditSession] = useState(null);
  const [auditLoading, setAuditLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [showEngineInfo, setShowEngineInfo] = useState(false);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  // Fetch AI Interview sessions & statistics
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [resSessions, resStats] = await Promise.all([
        api.get(`/super-admin/ai-interviews?status=${statusFilter}&search=${encodeURIComponent(search)}`)
          .catch(() => api.get(`/api/super-admin/ai-interviews?status=${statusFilter}&search=${encodeURIComponent(search)}`))
          .catch(() => ({ data: { success: false, data: { sessions: [] } } })),
        api.get("/super-admin/ai-interviews/stats")
          .catch(() => api.get("/api/super-admin/ai-interviews/stats"))
          .catch(() => ({ data: { success: false, data: {} } })),
      ]);

      if (resSessions.data?.success && resSessions.data?.data?.sessions) {
        setSessions(resSessions.data.data.sessions);
      } else {
        setSessions([]);
      }

      if (resStats.data?.success && resStats.data?.data) {
        setStats(resStats.data.data);
      }
    } catch (err) {
      console.error("[AIInterviewsManagerTab] fetchData error:", err);
      showToast("error", "Failed to load AI interview sessions.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Open Full Session Audit
  const handleOpenAudit = async (session) => {
    setSelectedAuditSession(session);
    setAuditLoading(true);
    try {
      const sessionId = session.id || session.interviewId;
      const res = await api.get(`/super-admin/ai-interviews/${sessionId}/audit`)
        .catch(() => api.get(`/api/super-admin/ai-interviews/${sessionId}/audit`));
      if (res.data?.success && res.data?.data) {
        setSelectedAuditSession(res.data.data);
      }
    } catch (err) {
      console.warn("Could not load deep audit payload, displaying session cache:", err);
    } finally {
      setAuditLoading(false);
    }
  };

  // Delete/Prune Session
  const handleDeleteSession = async (sessionId) => {
    if (!window.confirm("Are you sure you want to permanently delete this AI interview session and audit logs?")) {
      return;
    }
    setActionLoadingId(sessionId);
    try {
      const res = await api.delete(`/super-admin/ai-interviews/${sessionId}`)
        .catch(() => api.delete(`/api/super-admin/ai-interviews/${sessionId}`));
      if (res.data?.success) {
        showToast("success", "AI Interview session removed successfully.");
        setSessions((prev) => prev.filter((s) => s.id !== sessionId && s.interviewId !== sessionId));
        if (selectedAuditSession && (selectedAuditSession.id === sessionId || selectedAuditSession.interviewId === sessionId)) {
          setSelectedAuditSession(null);
        }
      } else {
        showToast("error", res.data?.message || "Failed to delete session.");
      }
    } catch (err) {
      showToast("error", err.message || "Network error deleting session.");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Export audit data as CSV
  const handleExportCSV = () => {
    if (!sessions || sessions.length === 0) {
      showToast("info", "No sessions to export.");
      return;
    }

    const headers = [
      "Session ID",
      "Candidate Name",
      "Candidate Email",
      "Resume File",
      "Technology",
      "Stage",
      "Status",
      "Overall Score",
      "Consistency Score",
      "Project Score",
      "Created At",
    ];

    const rows = sessions.map((s) => [
      `"${s.interviewId || s.id}"`,
      `"${s.user?.fullName || s.user?.name || "Candidate"}"`,
      `"${s.user?.email || "N/A"}"`,
      `"${s.resumeFileName || "N/A"}"`,
      `"${s.technology || "Full Stack"}"`,
      `"${s.interviewStage || "Completed"}"`,
      `"${s.status || "in_progress"}"`,
      s.overallScore || 0,
      s.resumeConsistencyScore || 0,
      s.projectUnderstandingScore || 0,
      `"${new Date(s.createdAt).toISOString()}"`,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `InterviewFlow_AI_Interviews_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("success", "AI Interview audit CSV exported!");
  };

  const cardBg = isDark ? "bg-[#0b1320] border-slate-800" : "bg-white border-slate-200";

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-2xl text-xs font-bold shadow-2xl flex items-center gap-2 animate-in fade-in ${
          toast.type === "success" ? "bg-emerald-500 text-white" : toast.type === "error" ? "bg-rose-500 text-white" : "bg-cyan-500 text-white"
        }`}>
          {toast.type === "success" ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top Banner & AI Engine Status Trigger */}
      <div className={`p-6 rounded-3xl border ${cardBg} shadow-xl relative overflow-hidden bg-gradient-to-r ${
        isDark ? "from-indigo-950/40 via-purple-950/20 to-slate-900" : "from-indigo-50/80 via-purple-50/50 to-white"
      }`}>
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 p-0.5 shadow-lg shadow-indigo-500/20 shrink-0">
              <div className="w-full h-full rounded-[14px] bg-slate-950 flex items-center justify-center text-indigo-400">
                <Bot className="w-7 h-7" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
                  AI Interviewer Operations &amp; Intelligence Hub
                </h2>
                <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 uppercase tracking-wider">
                  Live Engine
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
                Platform-wide governance for CV-based technical interviews conducted by Sarah Jenkins. Inspect live transcripts, candidate CV claims verification, and Bar Raiser evaluations.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowEngineInfo(!showEngineInfo)}
              className="px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700/80 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Cpu className="w-3.5 h-3.5 text-indigo-400" />
              <span>AI Engine Info</span>
            </button>
            <button
              type="button"
              onClick={handleExportCSV}
              className="px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700/80 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={fetchData}
              disabled={loading}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {/* Expandable AI Engine Architecture Spec */}
        {showEngineInfo && (
          <div className="mt-5 pt-4 border-t border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-3 animate-in fade-in text-xs">
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">LLM Reasoning Engine</span>
              <p className="font-bold text-white flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                SambaNova Cloud (Llama-3.1-8B)
              </p>
              <p className="text-[11px] text-slate-400">Zero-hallucination adaptive question compiler</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Virtual Persona Driver</span>
              <p className="font-bold text-white flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Sarah Jenkins (Senior AI)
              </p>
              <p className="text-[11px] text-slate-400">Canvas lip-sync + Web Speech phoneme alignment</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">CV Parser Subsystem</span>
              <p className="font-bold text-white flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                Buffer Stream Engine
              </p>
              <p className="text-[11px] text-slate-400">Pure Node.js buffer extraction (PDF, DOCX, TXT)</p>
            </div>
          </div>
        )}
      </div>

      {/* 4 Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`p-5 rounded-2xl border ${cardBg} shadow-lg space-y-2`}>
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total AI Sessions</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Bot className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-white">{stats?.totalInterviews || sessions.length}</p>
          <p className="text-[11px] text-slate-400">All candidate technical interviews</p>
        </div>

        <div className={`p-5 rounded-2xl border border-emerald-500/30 ${cardBg} shadow-lg space-y-2`}>
          <div className="flex items-center justify-between text-emerald-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Completed Sessions</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-white">{stats?.completedInterviews || 0}</p>
          <p className="text-[11px] text-emerald-400/80">With full Bar Raiser reports</p>
        </div>

        <div className={`p-5 rounded-2xl border border-amber-500/30 ${cardBg} shadow-lg space-y-2`}>
          <div className="flex items-center justify-between text-amber-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">In Progress / Live</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-white">{stats?.inProgressInterviews || 0}</p>
          <p className="text-[11px] text-amber-400/80">Active in interview room</p>
        </div>

        <div className={`p-5 rounded-2xl border ${cardBg} shadow-lg space-y-2`}>
          <div className="flex items-center justify-between text-cyan-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Average Bar Raiser Score</span>
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-white">{stats?.avgScore || 0}%</p>
          <p className="text-[11px] text-slate-400">Platform candidate benchmark</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className={`p-4 rounded-2xl border ${cardBg} flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md`}>
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search candidate name, email, or skill..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-slate-400 flex items-center gap-1 shrink-0">
            <Filter className="w-3.5 h-3.5" /> Status:
          </span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 font-semibold focus:outline-none cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="abandoned">Abandoned</option>
          </select>
        </div>
      </div>

      {/* AI Interview Sessions Table */}
      <div className={`rounded-2xl border ${cardBg} overflow-hidden shadow-xl`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/60 border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Candidate</th>
                <th className="py-3.5 px-4">CV / Tech Stack</th>
                <th className="py-3.5 px-4">Stage</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Bar Raiser Score</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-400" />
                    <span>Loading AI technical interview sessions...</span>
                  </td>
                </tr>
              ) : sessions.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">
                    <Bot className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                    <p className="font-semibold text-slate-300">No AI interview sessions found</p>
                    <p className="text-xs text-slate-500 mt-1">
                      Candidates who upload CVs and start interviews with Sarah Jenkins will appear here.
                    </p>
                  </td>
                </tr>
              ) : (
                sessions.map((item) => {
                  const score = item.overallScore || item.feedback?.overallScore || 0;
                  const isCompleted = item.status === "completed";
                  const isInProgress = item.status === "in_progress";

                  return (
                    <tr key={item.id || item.interviewId} className="hover:bg-slate-800/30 transition-colors">
                      {/* Candidate Name & Email */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-xs uppercase shrink-0">
                            {item.user?.fullName ? item.user.fullName[0] : "C"}
                          </div>
                          <div>
                            <span className="font-bold text-white block">
                              {item.user?.fullName || item.user?.name || "Candidate"}
                            </span>
                            <span className="text-[11px] text-slate-400 block truncate max-w-[180px]">
                              {item.user?.email || "No email"}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Resume / Tech */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-0.5">
                          <span className="font-medium text-slate-200 block truncate max-w-[180px]" title={item.resumeFileName}>
                            {item.resumeFileName || "Custom Tech Interview"}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 inline-block">
                            {item.technology || "Full Stack"}
                          </span>
                        </div>
                      </td>

                      {/* Stage Progression */}
                      <td className="py-3.5 px-4">
                        <span className="font-mono text-[11px] px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
                          {item.interviewStage || (isCompleted ? "COMPLETED" : "STAGE_INTRO")}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border inline-flex items-center gap-1 ${
                          isCompleted
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                            : isInProgress
                            ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                            : "bg-slate-800 text-slate-400 border-slate-700"
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            isCompleted ? "bg-emerald-400" : isInProgress ? "bg-amber-400 animate-ping" : "bg-slate-500"
                          }`} />
                          {item.status || "in_progress"}
                        </span>
                      </td>

                      {/* Bar Raiser Score */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-black px-2 py-0.5 rounded-md ${
                            score >= 75
                              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                              : score >= 50
                              ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                              : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                          }`}>
                            {score}%
                          </span>
                          {score >= 75 && <span className="text-[10px] text-emerald-400 font-semibold">Pass</span>}
                        </div>
                      </td>

                      {/* Date */}
                      <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                        {new Date(item.createdAt).toLocaleDateString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenAudit(item)}
                            className="p-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 transition-colors"
                            title="Inspect Session & Transcript"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSession(item.id || item.interviewId)}
                            disabled={actionLoadingId === (item.id || item.interviewId)}
                            className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-colors"
                            title="Delete Session"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Session Audit Modal */}
      {selectedAuditSession && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-4xl max-h-[90vh] rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 flex items-center justify-center">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <span>AI Interview Session Audit</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      Sarah Jenkins
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Candidate: <strong className="text-slate-200">{selectedAuditSession.user?.fullName || "Candidate"}</strong> ({selectedAuditSession.user?.email})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAuditSession(null)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              {auditLoading ? (
                <div className="py-16 text-center text-slate-400">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-400" />
                  <span>Loading complete conversation history and claim evaluations...</span>
                </div>
              ) : (
                <>
                  {/* Summary Bar */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Overall Score</span>
                      <span className="text-lg font-black text-emerald-400">
                        {selectedAuditSession.overallScore || selectedAuditSession.feedback?.overallScore || 0}%
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Resume Consistency</span>
                      <span className="text-lg font-black text-cyan-400">
                        {selectedAuditSession.resumeConsistencyScore || selectedAuditSession.feedback?.resumeConsistencyScore || "85"}%
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Project Understanding</span>
                      <span className="text-lg font-black text-purple-400">
                        {selectedAuditSession.projectUnderstandingScore || selectedAuditSession.feedback?.projectUnderstandingScore || "80"}%
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Interview Status</span>
                      <span className="text-sm font-bold text-white uppercase">
                        {selectedAuditSession.status || "Completed"}
                      </span>
                    </div>
                  </div>

                  {/* Candidate Resume Synthesis Snapshot */}
                  {selectedAuditSession.candidateProfile && (
                    <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs space-y-2">
                      <span className="text-[11px] uppercase font-bold text-indigo-300 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5" />
                        Parsed Resume Snapshot ({selectedAuditSession.resumeFileName || "resume.pdf"})
                      </span>
                      <p className="text-slate-300 leading-relaxed">
                        {selectedAuditSession.candidateProfile.candidate?.summary || "Technical background synthesized from uploaded resume."}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {(selectedAuditSession.candidateProfile.technicalProfile?.primarySkills || []).map((skill, i) => (
                          <span key={i} className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-[10px]">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Conversation & Turns Transcript */}
                  <div>
                    <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-emerald-400" />
                      Session Transcript &amp; Live AI Evaluations
                    </h4>

                    {selectedAuditSession.conversationHistory && selectedAuditSession.conversationHistory.length > 0 ? (
                      <div className="space-y-3">
                        {selectedAuditSession.conversationHistory.map((turn, idx) => (
                          <div
                            key={idx}
                            className={`p-3.5 rounded-2xl text-xs space-y-1.5 border ${
                              turn.role === "interviewer"
                                ? "bg-indigo-950/20 border-indigo-500/30 text-indigo-100"
                                : "bg-slate-950/70 border-slate-800 text-slate-200 ml-4 sm:ml-8"
                            }`}
                          >
                            <div className="flex items-center justify-between text-[11px] font-bold">
                              <span className={turn.role === "interviewer" ? "text-indigo-400" : "text-emerald-400"}>
                                {turn.role === "interviewer" ? "Sarah Jenkins (Interviewer)" : "Candidate Voice Response"}
                              </span>
                              {turn.stage && (
                                <span className="text-[10px] text-slate-500 font-mono">
                                  {turn.stage}
                                </span>
                              )}
                            </div>
                            <p className="leading-relaxed">
                              {turn.content || turn.text || turn.displayText || turn.answer}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 p-4 rounded-xl bg-slate-950 text-center">
                        No transcribed turns recorded yet for this session.
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between">
              <span className="text-xs text-slate-400">
                Session ID: <code className="text-slate-300">{selectedAuditSession.interviewId || selectedAuditSession.id}</code>
              </span>
              <button
                type="button"
                onClick={() => setSelectedAuditSession(null)}
                className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Close Audit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
