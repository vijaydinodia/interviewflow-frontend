"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  MessageSquare, AlertTriangle, CheckCircle2, Clock, Send,
  RefreshCw, X, ShieldAlert, Filter, Search, User, ExternalLink,
  ChevronRight, Trash2, Eye, Tag, Sparkles, Bot, Shield,
  Check, ArrowRight, UserCheck, UserPlus, Flame, AlertCircle,
  HelpCircle, MessageCircle, Copy, CornerDownRight, Layers,
  PhoneCall, Mail, Laptop, Info, ThumbsUp, ThumbsDown, Meh, Frown, FileText
} from "lucide-react";
import { useTheme } from "@/custom_hook/UseTheme";
import { api } from "@/api";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
    ? "http://localhost:5000"
    : "https://interviewflow-backend-073x.onrender.com");

export default function ComplaintManagerTab({ user = null, isAdmin = false, isSuperAdmin = false }) {
  const { isDark } = useTheme();

  const userRole = (user?.role || "").toLowerCase();
  const isSuperAdminUser = Boolean(isSuperAdmin || userRole === "superadmin");

  // Complaints & Stats state
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    open: 0,
    assigned: 0,
    inProgress: 0,
    resolved: 0,
    rejected: 0,
    critical: 0,
  });
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sentimentFilter, setSentimentFilter] = useState("all");

  // Active Selected Complaint for Details View / Chat Copilot
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketDetailsLoading, setTicketDetailsLoading] = useState(false);

  // Reply Composer State
  const [replyMessage, setReplyMessage] = useState("");
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false);

  // New Complaint Modal State
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newSubject, setNewSubject] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [newCategory, setNewCategory] = useState("Technical Issue");
  const [newCustomerName, setNewCustomerName] = useState("");
  const [newCustomerEmail, setNewCustomerEmail] = useState("");
  const [newSource, setNewSource] = useState("website");
  const [submittingComplaint, setSubmittingComplaint] = useState(false);

  // Fallback Testing Modal State
  const [testModalOpen, setTestModalOpen] = useState(false);
  const [testScenario, setTestScenario] = useState("provider1_fail_provider2_success");
  const [testResult, setTestResult] = useState(null);
  const [testingFallback, setTestingFallback] = useState(false);

  // Notifications / Toast
  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  }, []);

  // Fetch tickets and stats
  const fetchComplaints = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const isAgentOrAdmin = isAdmin || (user?.role && ["superadmin", "admin", "interviewer"].includes(user.role.toLowerCase()));
      let url = "/complaints";

      const queryParams = new URLSearchParams();
      if (statusFilter !== "all") queryParams.append("status", statusFilter);
      if (priorityFilter !== "all") queryParams.append("priority", priorityFilter);
      if (categoryFilter !== "all") queryParams.append("category", categoryFilter);
      if (sentimentFilter !== "all") queryParams.append("sentiment", sentimentFilter);
      if (searchTerm.trim()) queryParams.append("search", searchTerm.trim());

      // If user is candidate, fetch their tickets
      if (!isAgentOrAdmin && (user?.userId || user?.email)) {
        url = `/complaints/my-complaints?userId=${user?.userId || ""}&userEmail=${user?.email || ""}`;
      } else {
        const qs = queryParams.toString();
        if (qs) url += `?${qs}`;
      }

      // Try with api client first, fallback to fetch with API_BASE
      let res;
      try {
        res = await api.get(url);
      } catch (clientErr) {
        const token = typeof window !== "undefined" ? localStorage.getItem("interviewflow_token") : null;
        const rawRes = await fetch(`${API_BASE}${url}`, {
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });
        res = { data: await rawRes.json() };
      }

      if (res.data?.success) {
        setComplaints(res.data.data || []);
      } else {
        setComplaints([]);
      }
    } catch (err) {
      console.error("[ComplaintManagerTab] Error fetching complaints:", err);
      setComplaints([]);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [isAdmin, user, statusFilter, priorityFilter, categoryFilter, sentimentFilter, searchTerm]);

  const fetchStats = useCallback(async () => {
    try {
      setStatsLoading(true);
      let res;
      try {
        res = await api.get("/complaints/stats");
      } catch (e) {
        const token = typeof window !== "undefined" ? localStorage.getItem("interviewflow_token") : null;
        const raw = await fetch(`${API_BASE}/complaints/stats`, {
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });
        res = { data: await raw.json() };
      }

      if (res.data?.success && res.data.data) {
        setStats(res.data.data);
      }
    } catch (err) {
      console.error("[ComplaintManagerTab] Error fetching stats:", err);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchComplaints();
    fetchStats();
  }, [fetchComplaints, fetchStats]);

  // Load ticket details when selected
  const openTicketDetails = async (ticket) => {
    try {
      setTicketDetailsLoading(true);
      setSelectedTicket(ticket);
      setReplyMessage("");

      const id = ticket.complaintId || ticket.ticketId;
      let res;
      try {
        res = await api.get(`/complaints/${id}`);
      } catch (e) {
        const token = typeof window !== "undefined" ? localStorage.getItem("interviewflow_token") : null;
        const raw = await fetch(`${API_BASE}/complaints/${id}`, {
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });
        res = { data: await raw.json() };
      }

      if (res.data?.success && res.data.data) {
        setSelectedTicket(res.data.data);
      }
    } catch (err) {
      console.error("Error opening ticket details:", err);
    } finally {
      setTicketDetailsLoading(false);
    }
  };

  // Submit a new complaint
  const handleCreateComplaint = async (e) => {
    e.preventDefault();
    if (!newSubject.trim() || !newMessage.trim()) {
      showToast("error", "Subject and message are required.");
      return;
    }

    const email = newCustomerEmail.trim() || user?.email;
    if (!email) {
      showToast("error", "Customer email address is required.");
      return;
    }

    try {
      setSubmittingComplaint(true);
      const payload = {
        userId: user?.userId || null,
        customerName: newCustomerName.trim() || user?.fullName || user?.username || "Customer",
        customerEmail: email,
        subject: newSubject.trim(),
        message: newMessage.trim(),
        category: newCategory,
        source: newSource,
      };

      let res;
      try {
        res = await api.post("/complaints", payload);
      } catch (e) {
        console.warn("[ComplaintManagerTab] api.post failed, trying fallback fetch:", e.message);
        const token = typeof window !== "undefined" ? localStorage.getItem("interviewflow_token") : null;
        try {
          const raw = await fetch(`${API_BASE}/complaints`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify(payload),
          });
          res = { data: await raw.json() };
        } catch (fetchErr) {
          throw new Error(e.response?.data?.message || e.message || "Failed to connect to complaint backend.");
        }
      }

      if (res.data?.success) {
        showToast("success", `Ticket #${res.data.data?.ticketId} created! AI classification finished.`);
        setCreateModalOpen(false);
        setNewSubject("");
        setNewMessage("");
        fetchComplaints();
        fetchStats();
      } else {
        showToast("error", res.data?.message || "Failed to create complaint.");
      }
    } catch (err) {
      console.error("Error creating complaint:", err);
      showToast("error", err.message || "Failed to create complaint.");
    } finally {
      setSubmittingComplaint(false);
    }
  };

  // Send conversation message
  const handleSendReply = async () => {
    if (!replyMessage.trim() || !selectedTicket) return;

    try {
      setSendingReply(true);
      const payload = {
        message: replyMessage.trim(),
        isInternalNote,
        senderId: user?.userId || null,
        senderName: user?.fullName || user?.username || "Support Specialist",
        senderEmail: user?.email || "",
        senderType: "agent",
      };

      const id = selectedTicket.complaintId;
      let res;
      try {
        res = await api.post(`/complaints/${id}/messages`, payload);
      } catch (e) {
        const token = typeof window !== "undefined" ? localStorage.getItem("interviewflow_token") : null;
        const raw = await fetch(`${API_BASE}/complaints/${id}/messages`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(payload),
        });
        res = { data: await raw.json() };
      }

      if (res.data?.success) {
        setReplyMessage("");
        showToast("success", "Response sent to customer.");
        // Refresh ticket details
        openTicketDetails(selectedTicket);
        fetchComplaints(true);
      } else {
        showToast("error", res.data?.message || "Failed to send message.");
      }
    } catch (err) {
      console.error("Error sending message:", err);
      showToast("error", "Error sending message.");
    } finally {
      setSendingReply(false);
    }
  };

  // Toggle Auto-Reply on/off for selected ticket
  const handleToggleAutoReply = async () => {
    if (!selectedTicket) return;
    try {
      const id = selectedTicket.complaintId;
      const nextValue = selectedTicket.autoReply === false ? true : false;
      const res = await api.patch(`/complaints/${id}/auto-reply`, { autoReply: nextValue });
      if (res.data?.success) {
        setSelectedTicket((prev) => ({ ...prev, autoReply: nextValue }));
        showToast("success", `Auto-reply is now ${nextValue ? "ENABLED" : "PAUSED (SuperAdmin approval mode)"}`);
        fetchComplaints(true);
      }
    } catch (err) {
      showToast("error", err.response?.data?.message || "Failed to toggle auto-reply.");
    }
  };

  // Send manual or approved AI reply via email thread
  const handleSendEmailReply = async () => {
    if (!selectedTicket || !replyMessage.trim()) return;
    try {
      setSendingReply(true);
      const id = selectedTicket.complaintId;
      const res = await api.post(`/complaints/${id}/send-email-reply`, {
        replyMessage: replyMessage.trim(),
      });
      if (res.data?.success) {
        showToast("success", `Email sent to ${selectedTicket.customerEmail} in active thread!`);
        setReplyMessage("");
        fetchComplaints(true);
        // Refresh ticket messages
        const refreshed = await api.get(`/complaints/${id}`);
        if (refreshed.data?.success) {
          setSelectedTicket(refreshed.data.data);
        }
      } else {
        showToast("error", res.data?.message || "Failed to send email reply.");
      }
    } catch (err) {
      showToast("error", err.response?.data?.message || "Error sending email reply.");
    } finally {
      setSendingReply(false);
    }
  };

  // Trigger AI suggested reply generation
  const handleGenerateAiReply = async () => {
    if (!selectedTicket) return;
    try {
      setAiGenerating(true);
      const id = selectedTicket.complaintId;
      let res;
      try {
        res = await api.post(`/complaints/${id}/ai/suggest-reply`, {});
      } catch (e) {
        const token = typeof window !== "undefined" ? localStorage.getItem("interviewflow_token") : null;
        const raw = await fetch(`${API_BASE}/complaints/${id}/ai/suggest-reply`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({}),
        });
        res = { data: await raw.json() };
      }

      if (res.data?.success && res.data.data) {
        setSelectedTicket((prev) => ({
          ...prev,
          aiSuggestedReply: res.data.data.suggestedReply,
          aiProviderUsed: res.data.data.provider,
        }));
        showToast("success", `AI Suggested Reply ready (${res.data.data.provider})`);
      } else {
        showToast("error", "Could not generate AI reply.");
      }
    } catch (err) {
      console.error("AI Generation error:", err);
      showToast("error", "AI suggestion failed.");
    } finally {
      setAiGenerating(false);
    }
  };

  // Update Status with optional resolution notes
  const handleUpdateStatus = async (newStatus, resolutionNotes = "") => {
    if (!selectedTicket) return;
    try {
      const id = selectedTicket.complaintId;
      const res = await api.patch(`/complaints/${id}/status`, { status: newStatus, resolutionNotes });
      if (res.data?.success) {
        setSelectedTicket((prev) => ({ ...prev, status: newStatus, resolutionNotes }));
        showToast("success", `Status updated to ${newStatus}`);
        fetchComplaints(true);
        fetchStats();
      }
    } catch (err) {
      console.error("Status update error:", err);
      showToast("error", err.response?.data?.message || "Failed to update status.");
    }
  };

  // SuperAdmin: Resolve Complaint Action
  const handleResolveTicket = async () => {
    const note = window.prompt("Resolution Notes / Summary (sent in resolution notification to user):", selectedTicket.resolutionNotes || "");
    if (note === null) return;
    handleUpdateStatus("RESOLVED", note);
  };

  // SuperAdmin: Reject Complaint Action
  const handleRejectTicket = async () => {
    const reason = window.prompt("Reason for rejecting complaint (sent in notification to user):", "");
    if (reason === null) return;
    handleUpdateStatus("REJECTED", reason);
  };

  // SuperAdmin: Re-analyze complaint using AI
  const handleReanalyzeComplaint = async () => {
    if (!selectedTicket) return;
    try {
      setAiGenerating(true);
      const id = selectedTicket.complaintId;
      const res = await api.post(`/complaints/${id}/ai/analyze`, {});
      if (res.data?.success && res.data.data) {
        setSelectedTicket((prev) => ({
          ...prev,
          ...res.data.data.complaint,
          aiRecommendedAction: res.data.data.aiMeta?.recommendedAction || prev.aiRecommendedAction,
        }));
        showToast("success", `AI Analysis refreshed (${res.data.data.aiMeta?.provider || "AI"})`);
        fetchComplaints(true);
      }
    } catch (err) {
      console.error("Re-analyze error:", err);
      showToast("error", err.response?.data?.message || "AI re-analysis failed.");
    } finally {
      setAiGenerating(false);
    }
  };

  // Assign agent
  const handleAssignToMe = async () => {
    if (!selectedTicket) return;
    try {
      const id = selectedTicket.complaintId;
      const agentId = user?.userId || "me";
      const agentName = user?.fullName || user?.username || "Support Agent";
      const res = await api.patch(`/complaints/${id}/assign`, { agentId, agentName });
      if (res.data?.success) {
        setSelectedTicket((prev) => ({ ...prev, assignedAgentId: agentId, status: "ASSIGNED" }));
        showToast("success", `Ticket assigned to ${agentName}`);
        fetchComplaints(true);
        fetchStats();
      }
    } catch (err) {
      showToast("error", "Failed to assign agent.");
    }
  };

  // Run AI Fallback Test Scenario
  const handleRunFallbackTest = async () => {
    try {
      setTestingFallback(true);
      setTestResult(null);
      const res = await api.post("/complaints/test-fallback", { scenario: testScenario });
      if (res.data?.success) {
        setTestResult(res.data);
        showToast("success", "AI Fallback Test finished!");
      }
    } catch (err) {
      console.error("Fallback test error:", err);
      showToast("error", "Test failed to run.");
    } finally {
      setTestingFallback(false);
    }
  };

  // Helper colors
  const getPriorityBadge = (pri) => {
    const p = (pri || "MEDIUM").toUpperCase();
    if (p === "CRITICAL") return "bg-red-500/15 text-red-400 border-red-500/40";
    if (p === "HIGH") return "bg-orange-500/15 text-orange-400 border-orange-500/40";
    if (p === "MEDIUM") return "bg-amber-500/15 text-amber-400 border-amber-500/40";
    return "bg-emerald-500/15 text-emerald-400 border-emerald-500/40";
  };

  const getStatusBadge = (st) => {
    const s = (st || "OPEN").toUpperCase();
    if (s === "OPEN") return "bg-amber-500/15 text-amber-400 border-amber-500/40";
    if (s === "ASSIGNED") return "bg-indigo-500/15 text-indigo-400 border-indigo-500/40";
    if (s === "IN_PROGRESS") return "bg-sky-500/15 text-sky-400 border-sky-500/40";
    if (s === "WAITING_FOR_CUSTOMER") return "bg-purple-500/15 text-purple-400 border-purple-500/40";
    if (s === "REOPENED") return "bg-rose-500/15 text-rose-400 border-rose-500/40";
    if (s === "RESOLVED") return "bg-emerald-500/15 text-emerald-400 border-emerald-500/40";
    return "bg-slate-500/15 text-slate-400 border-slate-500/40";
  };

  const getSentimentIcon = (sent) => {
    const s = (sent || "NEUTRAL").toUpperCase();
    if (s === "ANGRY") return <span className="flex items-center gap-1 text-red-400 font-bold text-xs"><Frown className="w-3.5 h-3.5 text-red-400" /> ANGRY</span>;
    if (s === "NEGATIVE") return <span className="flex items-center gap-1 text-amber-400 font-semibold text-xs"><Meh className="w-3.5 h-3.5 text-amber-400" /> NEGATIVE</span>;
    if (s === "POSITIVE") return <span className="flex items-center gap-1 text-emerald-400 font-semibold text-xs"><ThumbsUp className="w-3.5 h-3.5 text-emerald-400" /> POSITIVE</span>;
    return <span className="flex items-center gap-1 text-slate-400 text-xs"><Info className="w-3.5 h-3.5 text-slate-400" /> NEUTRAL</span>;
  };

  return (
    <div className={`w-full min-h-screen ${isDark ? "bg-[#070D12] text-slate-100" : "bg-slate-50 text-slate-900"} transition-colors pb-16`}>
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border transition-all animate-bounce ${
          toast.type === "success"
            ? "bg-emerald-950/90 border-emerald-500/60 text-emerald-200"
            : "bg-red-950/90 border-red-500/60 text-red-200"
        }`}>
          {toast.type === "success" ? <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" /> : <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />}
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-sky-500/20 to-blue-600/20 border border-sky-500/30 text-sky-400">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-sky-400 via-teal-300 to-blue-500 bg-clip-text text-transparent">
                AI Customer Complaint Resolver
              </h1>
              <p className="text-xs md:text-sm text-slate-400 mt-0.5">
                Multi-provider AI classification, real-time sentiment analysis, conversational copilot, and safe fallback.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setTestModalOpen(true)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-xl border flex items-center gap-2 transition-all ${
              isDark
                ? "bg-slate-900/80 border-slate-700/70 text-slate-300 hover:border-slate-500"
                : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            Test AI Fallback
          </button>

          <button
            onClick={() => setCreateModalOpen(true)}
            className="px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white shadow-lg shadow-sky-500/20 flex items-center gap-2 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            New Complaint Ticket
          </button>

          <button
            onClick={() => { fetchComplaints(); fetchStats(); }}
            title="Refresh Complaints"
            className={`p-2 rounded-xl border transition-all ${
              isDark
                ? "bg-slate-900/80 border-slate-700/70 text-slate-300 hover:border-slate-500"
                : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 mb-8">
        {[
          { label: "Total Complaints", value: stats.total, color: "text-slate-200", border: "border-slate-700/60", bg: isDark ? "bg-slate-900/50" : "bg-white" },
          { label: "Open Tickets", value: stats.open, color: "text-amber-400", border: "border-amber-500/30", bg: isDark ? "bg-amber-950/20" : "bg-amber-50" },
          { label: "Assigned", value: stats.assigned, color: "text-indigo-400", border: "border-indigo-500/30", bg: isDark ? "bg-indigo-950/20" : "bg-indigo-50" },
          { label: "In Progress", value: stats.inProgress, color: "text-sky-400", border: "border-sky-500/30", bg: isDark ? "bg-sky-950/20" : "bg-sky-50" },
          { label: "Resolved", value: stats.resolved, color: "text-emerald-400", border: "border-emerald-500/30", bg: isDark ? "bg-emerald-950/20" : "bg-emerald-50" },
          { label: "Critical Priority", value: stats.critical, color: "text-red-400", border: "border-red-500/30", bg: isDark ? "bg-red-950/20" : "bg-red-50" },
        ].map((card, idx) => (
          <div
            key={idx}
            className={`p-4 rounded-2xl border ${card.border} ${card.bg} shadow-sm backdrop-blur-md transition-all`}
          >
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">{card.label}</p>
            <p className={`text-2xl font-black mt-1 ${card.color}`}>
              {statsLoading ? "—" : card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Filter and Search Bar */}
      <div className={`p-4 rounded-2xl border mb-6 ${isDark ? "bg-[#0B131B] border-slate-800" : "bg-white border-slate-200"} shadow-sm`}>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3.5 items-center">
          {/* Search Input */}
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by ticket #, subject, message, customer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border transition-all ${
                isDark
                  ? "bg-slate-900/90 border-slate-700/70 text-slate-100 placeholder-slate-500 focus:border-sky-500"
                  : "bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-sky-500"
              }`}
            />
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={`w-full px-3 py-2.5 text-xs rounded-xl border ${
                isDark
                  ? "bg-slate-900/90 border-slate-700/70 text-slate-200"
                  : "bg-slate-50 border-slate-300 text-slate-800"
              }`}
            >
              <option value="all">Status: All</option>
              <option value="OPEN">OPEN</option>
              <option value="ASSIGNED">ASSIGNED</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="WAITING_FOR_CUSTOMER">WAITING_FOR_CUSTOMER</option>
              <option value="REOPENED">REOPENED</option>
              <option value="RESOLVED">RESOLVED</option>
              <option value="REJECTED">REJECTED</option>
            </select>
          </div>

          {/* Priority Filter */}
          <div>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className={`w-full px-3 py-2.5 text-xs rounded-xl border ${
                isDark
                  ? "bg-slate-900/90 border-slate-700/70 text-slate-200"
                  : "bg-slate-50 border-slate-300 text-slate-800"
              }`}
            >
              <option value="all">Priority: All</option>
              <option value="CRITICAL">CRITICAL</option>
              <option value="HIGH">HIGH</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="LOW">LOW</option>
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className={`w-full px-3 py-2.5 text-xs rounded-xl border ${
                isDark
                  ? "bg-slate-900/90 border-slate-700/70 text-slate-200"
                  : "bg-slate-50 border-slate-300 text-slate-800"
              }`}
            >
              <option value="all">Category: All</option>
              <option value="Technical Issue">Technical Issue</option>
              <option value="Payment Issue">Payment Issue</option>
              <option value="Account Issue">Account Issue</option>
              <option value="Interview Issue">Interview Issue</option>
              <option value="Platform Issue">Platform Issue</option>
              <option value="Bug Report">Bug Report</option>
              <option value="Feature Request">Feature Request</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
      </div>

      {/* Complaints Table */}
      <div className={`rounded-2xl border overflow-hidden ${isDark ? "bg-[#0B131B] border-slate-800" : "bg-white border-slate-200"} shadow-sm`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className={`border-b ${isDark ? "bg-slate-900/90 border-slate-800 text-slate-400" : "bg-slate-100 border-slate-200 text-slate-600"}`}>
              <tr>
                <th className="py-3 px-4 font-bold">Ticket ID</th>
                <th className="py-3 px-4 font-bold">Subject & Details</th>
                <th className="py-3 px-4 font-bold">Customer</th>
                <th className="py-3 px-4 font-bold">Category</th>
                <th className="py-3 px-4 font-bold">Priority</th>
                <th className="py-3 px-4 font-bold">Sentiment</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold">Assigned Agent</th>
                <th className="py-3 px-4 font-bold">Created</th>
                <th className="py-3 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDark ? "divide-slate-800/80" : "divide-slate-100"}`}>
              {loading ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400">
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw className="w-5 h-5 animate-spin text-sky-400" />
                      <span>Loading complaints...</span>
                    </div>
                  </td>
                </tr>
              ) : complaints.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <MessageSquare className="w-8 h-8 text-slate-600" />
                      <p className="font-semibold text-slate-300">No complaints found</p>
                      <p className="text-xs text-slate-500">Try adjusting your filters or click "New Complaint Ticket" to submit one.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                complaints.map((item) => (
                  <tr
                    key={item.complaintId}
                    className={`transition-colors cursor-pointer ${
                      isDark ? "hover:bg-slate-800/50" : "hover:bg-slate-50"
                    }`}
                    onClick={() => openTicketDetails(item)}
                  >
                    {/* Ticket ID */}
                    <td className="py-3 px-4 font-mono font-bold text-sky-400 whitespace-nowrap">
                      #{item.ticketId}
                    </td>

                    {/* Subject & Summary */}
                    <td className="py-3 px-4 max-w-xs">
                      <p className="font-semibold text-slate-200 truncate">{item.subject}</p>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">
                        {item.aiSummary || item.message}
                      </p>
                    </td>

                    {/* Customer */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <p className="font-medium text-slate-200">{item.customerName || "Customer"}</p>
                      <p className="text-[11px] text-slate-400">{item.customerEmail}</p>
                    </td>

                    {/* Category */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                        isDark ? "bg-slate-800/80 border-slate-700 text-slate-300" : "bg-slate-100 border-slate-200 text-slate-700"
                      }`}>
                        {item.category || "General"}
                      </span>
                    </td>

                    {/* Priority */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-black border uppercase ${getPriorityBadge(item.priority)}`}>
                        {item.priority || "MEDIUM"}
                      </span>
                    </td>

                    {/* Sentiment */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      {getSentimentIcon(item.sentiment)}
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider ${getStatusBadge(item.status)}`}>
                        {item.status || "OPEN"}
                      </span>
                    </td>

                    {/* Assigned Agent */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      {item.assignedAgent ? (
                        <span className="flex items-center gap-1.5 text-slate-300 font-medium text-xs">
                          <UserCheck className="w-3.5 h-3.5 text-indigo-400" />
                          {item.assignedAgent.firstName || item.assignedAgent.username || "Assigned"}
                        </span>
                      ) : (
                        <span className="text-slate-500 text-[11px] italic">Unassigned</span>
                      )}
                    </td>

                    {/* Created At */}
                    <td className="py-3 px-4 whitespace-nowrap text-slate-400 text-[11px]">
                      {new Date(item.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </td>

                    {/* Action */}
                    <td className="py-3 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => openTicketDetails(item)}
                        className="px-3 py-1.5 text-xs font-bold rounded-xl bg-sky-500/15 border border-sky-500/40 text-sky-400 hover:bg-sky-500/25 transition-all flex items-center gap-1 ml-auto"
                      >
                        <Bot className="w-3.5 h-3.5" />
                        Copilot
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ticket Details & AI Copilot Modal / Drawer */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className={`w-full max-w-6xl max-h-[92vh] rounded-3xl border shadow-2xl flex flex-col overflow-hidden ${
            isDark ? "bg-[#090F16] border-slate-800 text-slate-100" : "bg-white border-slate-200 text-slate-900"
          }`}>
            {/* Modal Header */}
            <div className={`p-4 sm:p-6 border-b flex items-center justify-between gap-4 ${
              isDark ? "border-slate-800 bg-slate-900/60" : "border-slate-200 bg-slate-50"
            }`}>
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-sky-500/15 text-sky-400 border border-sky-500/30">
                  <Bot className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-xs font-mono font-bold text-sky-400">
                      #{selectedTicket.ticketId}
                    </span>
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-black border uppercase ${getPriorityBadge(selectedTicket.priority)}`}>
                      {selectedTicket.priority}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase ${getStatusBadge(selectedTicket.status)}`}>
                      {selectedTicket.status}
                    </span>
                    {getSentimentIcon(selectedTicket.sentiment)}
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-slate-100 mt-1 line-clamp-1">
                    {selectedTicket.subject}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Auto-Reply Control Toggle for SuperAdmin */}
                {isSuperAdminUser && (
                  <button
                    type="button"
                    onClick={handleToggleAutoReply}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
                      selectedTicket.autoReply !== false
                        ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/25"
                        : "bg-amber-500/15 border-amber-500/40 text-amber-400 hover:bg-amber-500/25"
                    }`}
                    title="Toggle automatic AI email replies for this ticket"
                  >
                    {selectedTicket.autoReply !== false ? (
                      <>
                        <Bot className="w-3.5 h-3.5" />
                        <span>Auto-Reply: ON</span>
                      </>
                    ) : (
                      <>
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>SuperAdmin Approval Mode</span>
                      </>
                    )}
                  </button>
                )}

                <button
                  onClick={() => setSelectedTicket(null)}
                  className="p-2 rounded-xl border border-slate-700/60 text-slate-400 hover:text-slate-100 hover:border-slate-500 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body: Two Column Layout */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left / Main Area: Conversation & Messages */}
              <div className="lg:col-span-7 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <MessageCircle className="w-4 h-4 text-sky-400" />
                    Conversation History
                  </h3>
                  <span className="text-[11px] text-slate-500 font-mono">
                    Source: {selectedTicket.source || "website"}
                  </span>
                </div>

                {/* Messages Stream */}
                <div className={`p-4 rounded-2xl border flex-1 min-h-[320px] max-h-[460px] overflow-y-auto flex flex-col gap-3.5 ${
                  isDark ? "bg-[#050A0E] border-slate-800" : "bg-slate-50 border-slate-200"
                }`}>
                  {selectedTicket.messages && selectedTicket.messages.length > 0 ? (
                    selectedTicket.messages.map((msg, idx) => {
                      const isAgent = msg.senderType === "agent";
                      const isSystem = msg.senderType === "system";

                      if (isSystem) {
                        return (
                          <div key={idx} className="flex justify-center my-1">
                            <span className="text-[10px] font-mono text-slate-400 bg-slate-800/60 px-3 py-1 rounded-full border border-slate-700/40">
                              ℹ️ {msg.message}
                            </span>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={idx}
                          className={`flex flex-col max-w-[85%] ${
                            isAgent ? "self-end items-end" : "self-start items-start"
                          }`}
                        >
                          <div className="flex items-center gap-1.5 mb-1 text-[11px] text-slate-400">
                            <span className="font-semibold text-slate-300">
                              {msg.senderName || (isAgent ? "Support Specialist" : "Customer")}
                            </span>
                            {isAgent && (
                              <span className="px-1.5 py-0.2 rounded text-[9px] bg-sky-500/20 text-sky-300 font-bold">
                                AGENT
                              </span>
                            )}
                            {msg.isInternalNote && (
                              <span className="px-1.5 py-0.2 rounded text-[9px] bg-amber-500/20 text-amber-300 font-bold">
                                INTERNAL NOTE
                              </span>
                            )}
                            <span className="text-[10px] text-slate-500">
                              {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </span>
                          </div>

                          <div className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                            msg.isInternalNote
                              ? "bg-amber-950/40 border border-amber-500/40 text-amber-200"
                              : isAgent
                              ? "bg-gradient-to-br from-sky-600 to-blue-700 text-white rounded-tr-none shadow-md"
                              : isDark
                              ? "bg-slate-800 border border-slate-700/80 text-slate-200 rounded-tl-none"
                              : "bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm"
                          }`}>
                            <p className="whitespace-pre-wrap">{msg.message}</p>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="m-auto text-center text-slate-500 text-xs">
                      No conversation history yet.
                    </div>
                  )}
                </div>

                {/* Reply Composer */}
                <div className={`p-4 rounded-2xl border ${isDark ? "bg-[#0B131B] border-slate-800" : "bg-white border-slate-200"} flex flex-col gap-3`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                      <Send className="w-3.5 h-3.5 text-sky-400" />
                      Agent Reply Composer
                    </span>
                    <label className="flex items-center gap-2 cursor-pointer text-[11px] text-slate-400">
                      <input
                        type="checkbox"
                        checked={isInternalNote}
                        onChange={(e) => setIsInternalNote(e.target.checked)}
                        className="rounded border-slate-700 text-amber-500 focus:ring-0"
                      />
                      <span>Internal note only</span>
                    </label>
                  </div>

                  <textarea
                    rows={4}
                    placeholder="Type your response to the customer here... (or click 'Use Suggested Reply' from AI section)"
                    value={replyMessage}
                    onChange={(e) => setReplyMessage(e.target.value)}
                    className={`w-full p-3 text-xs rounded-xl border transition-all resize-none ${
                      isDark
                        ? "bg-slate-900 border-slate-700/80 text-slate-100 placeholder-slate-500 focus:border-sky-500"
                        : "bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-sky-500"
                    }`}
                  />

                  <div className="flex items-center justify-between gap-3">
                    {selectedTicket.aiSuggestedReply && (
                      <button
                        type="button"
                        onClick={() => setReplyMessage(selectedTicket.aiSuggestedReply)}
                        className="text-xs font-semibold text-sky-400 hover:text-sky-300 flex items-center gap-1.5 transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Use Suggested Reply
                      </button>
                    )}

                    <div className="flex items-center gap-2 ml-auto">
                      {selectedTicket.source === "email" && isSuperAdminUser && (
                        <button
                          type="button"
                          onClick={handleSendEmailReply}
                          disabled={sendingReply || !replyMessage.trim()}
                          className="px-3.5 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-white shadow-md shadow-emerald-500/20 disabled:opacity-50 flex items-center gap-1.5 transition-all"
                          title="Send reply to customer via email in the existing thread"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          Send Email in Thread
                        </button>
                      )}

                      <button
                        onClick={handleSendReply}
                        disabled={sendingReply || !replyMessage.trim()}
                        className="px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white shadow-md shadow-sky-500/20 disabled:opacity-50 flex items-center gap-2 transition-all"
                      >
                        {sendingReply ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                        Send Reply
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right / Information & AI Section */}
              <div className="lg:col-span-5 flex flex-col gap-4">
                {/* ── SUPERADMIN ONLY: AI COMPLAINT RESOLVER COPILOT ── */}
                {isSuperAdminUser ? (
                  <>
                    <div className={`p-4 rounded-2xl border ${
                      isDark ? "bg-gradient-to-b from-sky-950/25 to-[#0B131B] border-sky-500/30" : "bg-sky-50/50 border-sky-200"
                    } flex flex-col gap-3.5`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-lg bg-sky-500/20 text-sky-400">
                            <Sparkles className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="text-xs font-bold text-sky-300 block">AI Complaint Resolver</span>
                            <span className="text-[10px] text-slate-400">SuperAdmin Decision Support</span>
                          </div>
                        </div>

                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                          Provider: {selectedTicket.aiProviderUsed || "Auto"}
                        </span>
                      </div>

                      {/* AI Metrics Grid */}
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div className={`p-2.5 rounded-xl border ${isDark ? "bg-slate-900/60 border-slate-800" : "bg-white border-slate-200"}`}>
                          <span className="text-slate-400 text-[10px] uppercase font-bold block">Urgency</span>
                          <span className="font-bold text-amber-400">{selectedTicket.urgency || selectedTicket.priority || "MEDIUM"}</span>
                        </div>
                        <div className={`p-2.5 rounded-xl border ${isDark ? "bg-slate-900/60 border-slate-800" : "bg-white border-slate-200"}`}>
                          <span className="text-slate-400 text-[10px] uppercase font-bold block">Sentiment</span>
                          <span className="font-bold text-slate-200">{selectedTicket.sentiment || "NEUTRAL"}</span>
                        </div>
                      </div>

                      {/* AI Executive Summary */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                            AI Executive Summary
                          </p>
                          <button
                            onClick={handleReanalyzeComplaint}
                            disabled={aiGenerating}
                            className="text-[10px] font-bold text-sky-400 hover:text-sky-300 flex items-center gap-1 disabled:opacity-50"
                          >
                            <RefreshCw className={`w-3 h-3 ${aiGenerating ? "animate-spin" : ""}`} />
                            Re-Analyze
                          </button>
                        </div>
                        <div className={`p-3 rounded-xl border text-xs leading-relaxed ${
                          isDark ? "bg-slate-900/80 border-slate-800 text-slate-200" : "bg-white border-slate-200 text-slate-800"
                        }`}>
                          {selectedTicket.aiSummary || selectedTicket.message}
                        </div>
                      </div>

                      {/* AI Recommended Action (Resolution Checklist) */}
                      {selectedTicket.aiRecommendedAction && (
                        <div>
                          <p className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                            AI Recommended Action
                          </p>
                          <div className={`p-3 rounded-xl border text-xs leading-relaxed whitespace-pre-wrap ${
                            isDark ? "bg-amber-950/20 border-amber-500/30 text-amber-200 font-sans" : "bg-amber-50 border-amber-200 text-amber-900 font-sans"
                          }`}>
                            {selectedTicket.aiRecommendedAction}
                          </div>
                        </div>
                      )}

                      {/* AI Suggested Reply */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                            AI Suggested Reply
                          </p>
                          <button
                            onClick={handleGenerateAiReply}
                            disabled={aiGenerating}
                            className="text-[10px] font-bold text-sky-400 hover:text-sky-300 flex items-center gap-1 disabled:opacity-50"
                          >
                            <RefreshCw className={`w-3 h-3 ${aiGenerating ? "animate-spin" : ""}`} />
                            Generate Suggestion
                          </button>
                        </div>

                        <div className={`p-3 rounded-xl border text-xs leading-relaxed max-h-[160px] overflow-y-auto whitespace-pre-wrap ${
                          isDark ? "bg-slate-900/80 border-slate-800 text-slate-300 font-sans text-xs" : "bg-white border-slate-200 text-slate-700 font-sans text-xs"
                        }`}>
                          {selectedTicket.aiSuggestedReply || "No suggested reply yet. Click Generate Suggestion to create one."}
                        </div>

                        {selectedTicket.aiSuggestedReply && (
                          <div className="mt-2.5 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setReplyMessage(selectedTicket.aiSuggestedReply);
                                showToast("success", "Inserted into reply box for editing!");
                              }}
                              className="flex-1 py-1.5 text-xs font-bold rounded-xl bg-sky-500/15 border border-sky-500/40 text-sky-400 hover:bg-sky-500/25 transition-all flex items-center justify-center gap-1.5"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              Edit Reply
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setReplyMessage(selectedTicket.aiSuggestedReply);
                                showToast("success", "AI reply ready in composer to send!");
                              }}
                              className="flex-1 py-1.5 text-xs font-bold rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-white hover:opacity-90 transition-all flex items-center justify-center gap-1.5"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              Use AI Reply
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* SuperAdmin Ticket Resolution & Controls Card */}
                    <div className={`p-4 rounded-2xl border ${isDark ? "bg-[#0B131B] border-slate-800" : "bg-white border-slate-200"} flex flex-col gap-3.5`}>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        SuperAdmin Resolution Actions
                      </h4>

                      {/* Quick Resolution Buttons */}
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={handleResolveTicket}
                          className="py-2 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-400 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Resolve Ticket
                        </button>
                        <button
                          onClick={handleRejectTicket}
                          className="py-2 px-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-400 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                        >
                          <X className="w-3.5 h-3.5" />
                          Reject Ticket
                        </button>
                      </div>

                      {/* Status Dropdown */}
                      <div>
                        <label className="text-[11px] font-semibold text-slate-400 mb-1 block">
                          Change Status:
                        </label>
                        <select
                          value={selectedTicket.status}
                          onChange={(e) => handleUpdateStatus(e.target.value)}
                          className={`w-full px-3 py-2 text-xs rounded-xl border ${
                            isDark ? "bg-slate-900 border-slate-700 text-slate-200" : "bg-slate-50 border-slate-300 text-slate-800"
                          }`}
                        >
                          <option value="OPEN">OPEN (Awaiting Review)</option>
                          <option value="ASSIGNED">ASSIGNED</option>
                          <option value="IN_PROGRESS">IN_PROGRESS</option>
                          <option value="RESOLVED">RESOLVED</option>
                          <option value="REJECTED">REJECTED</option>
                        </select>
                      </div>

                      {/* Assigned Agent */}
                      <div>
                        <label className="text-[11px] font-semibold text-slate-400 mb-1 block">
                          Assigned Agent:
                        </label>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs text-slate-200 font-medium">
                            {selectedTicket.assignedAgent
                              ? `${selectedTicket.assignedAgent.firstName || selectedTicket.assignedAgent.username} (${selectedTicket.assignedAgent.email})`
                              : "Unassigned"}
                          </span>
                          <button
                            onClick={handleAssignToMe}
                            className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-indigo-500/15 border border-indigo-500/40 text-indigo-400 hover:bg-indigo-500/25 transition-all"
                          >
                            Assign to Me
                          </button>
                        </div>
                      </div>

                      {/* Customer Info Card */}
                      <div className={`p-3 rounded-xl border ${isDark ? "bg-slate-900/60 border-slate-800" : "bg-slate-50 border-slate-200"} text-xs flex flex-col gap-1.5`}>
                        <p className="font-semibold text-slate-300">Customer Details:</p>
                        <p className="text-slate-400"><span className="text-slate-500">Name:</span> {selectedTicket.customerName || "N/A"}</p>
                        <p className="text-slate-400"><span className="text-slate-500">Email:</span> {selectedTicket.customerEmail}</p>
                        <p className="text-slate-400"><span className="text-slate-500">Created:</span> {new Date(selectedTicket.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                  </>
                ) : (
                  /* ── CANDIDATE / INTERVIEWER: STANDARD TICKET INFORMATION ONLY (NO AI) ── */
                  <div className={`p-5 rounded-2xl border ${isDark ? "bg-[#0B131B] border-slate-800" : "bg-white border-slate-200"} flex flex-col gap-4`}>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Ticket Information
                    </h4>

                    <div className="space-y-3 text-xs">
                      <div className={`p-3 rounded-xl border ${isDark ? "bg-slate-900/60 border-slate-800" : "bg-slate-50 border-slate-200"} space-y-2`}>
                        <div>
                          <span className="text-slate-400 text-[11px]">Ticket ID:</span>
                          <p className="font-mono font-bold text-sky-400 text-sm">#{selectedTicket.ticketId}</p>
                        </div>
                        <div>
                          <span className="text-slate-400 text-[11px]">Category:</span>
                          <p className="font-semibold text-slate-200">{selectedTicket.category}</p>
                        </div>
                        <div>
                          <span className="text-slate-400 text-[11px]">Status:</span>
                          <div className="mt-0.5">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${getStatusBadge(selectedTicket.status)}`}>
                              {selectedTicket.status}
                            </span>
                          </div>
                        </div>
                        <div>
                          <span className="text-slate-400 text-[11px]">Date Submitted:</span>
                          <p className="text-slate-300">{new Date(selectedTicket.createdAt).toLocaleString()}</p>
                        </div>
                      </div>

                      <div className={`p-3.5 rounded-xl border ${isDark ? "bg-slate-900/40 border-slate-800" : "bg-slate-50 border-slate-200"} space-y-1.5`}>
                        <div className="flex items-center gap-1.5 text-sky-400 font-bold">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Support Team Notified</span>
                        </div>
                        <p className="text-slate-400 text-[11px] leading-relaxed">
                          Your ticket has been logged with our support team. You can reply directly in the message box on the left, and a support specialist will answer your inquiries here.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Complaint Ticket Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className={`w-full max-w-xl rounded-3xl border shadow-2xl p-6 ${
            isDark ? "bg-[#0B131B] border-slate-800 text-slate-100" : "bg-white border-slate-200 text-slate-900"
          }`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-sky-500/20 text-sky-400">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100">Raise Customer Complaint</h3>
                  <p className="text-xs text-slate-400">AI will automatically categorize, assign priority, and craft a suggested reply.</p>
                </div>
              </div>
              <button
                onClick={() => setCreateModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateComplaint} className="flex flex-col gap-3.5 text-xs">
              <div>
                <label className="font-semibold text-slate-300 block mb-1">Subject / Problem Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cannot enter live interview room, compiler fails to execute code"
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  className={`w-full p-2.5 rounded-xl border ${
                    isDark ? "bg-slate-900 border-slate-700 text-slate-100" : "bg-slate-50 border-slate-300 text-slate-900"
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Customer Name</label>
                  <input
                    type="text"
                    placeholder="Full name"
                    value={newCustomerName}
                    onChange={(e) => setNewCustomerName(e.target.value)}
                    className={`w-full p-2.5 rounded-xl border ${
                      isDark ? "bg-slate-900 border-slate-700 text-slate-100" : "bg-slate-50 border-slate-300 text-slate-900"
                    }`}
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Customer Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="email@domain.com"
                    value={newCustomerEmail}
                    onChange={(e) => setNewCustomerEmail(e.target.value)}
                    className={`w-full p-2.5 rounded-xl border ${
                      isDark ? "bg-slate-900 border-slate-700 text-slate-100" : "bg-slate-50 border-slate-300 text-slate-900"
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Initial Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className={`w-full p-2.5 rounded-xl border ${
                      isDark ? "bg-slate-900 border-slate-700 text-slate-200" : "bg-slate-50 border-slate-300 text-slate-800"
                    }`}
                  >
                    <option value="Technical Issue">Technical Issue</option>
                    <option value="Payment Issue">Payment Issue</option>
                    <option value="Account Issue">Account Issue</option>
                    <option value="Interview Issue">Interview Issue</option>
                    <option value="Platform Issue">Platform Issue</option>
                    <option value="Bug Report">Bug Report</option>
                    <option value="Feature Request">Feature Request</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Source Channel</label>
                  <select
                    value={newSource}
                    onChange={(e) => setNewSource(e.target.value)}
                    className={`w-full p-2.5 rounded-xl border ${
                      isDark ? "bg-slate-900 border-slate-700 text-slate-200" : "bg-slate-50 border-slate-300 text-slate-800"
                    }`}
                  >
                    <option value="website">website</option>
                    <option value="chat">chat</option>
                    <option value="email">email</option>
                    <option value="manual">manual</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Complaint Description / Message *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Describe the complaint in detail..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className={`w-full p-2.5 rounded-xl border resize-none ${
                    isDark ? "bg-slate-900 border-slate-700 text-slate-100" : "bg-slate-50 border-slate-300 text-slate-900"
                  }`}
                />
              </div>

              <div className="flex items-center justify-end gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 font-semibold text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingComplaint}
                  className="px-5 py-2.5 font-bold rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-lg shadow-sky-500/20 disabled:opacity-50 flex items-center gap-2"
                >
                  {submittingComplaint ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  Submit with AI Classification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Fallback Verification Modal */}
      {testModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className={`w-full max-w-2xl rounded-3xl border shadow-2xl p-6 ${
            isDark ? "bg-[#0B131B] border-slate-800 text-slate-100" : "bg-white border-slate-200 text-slate-900"
          }`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100">Live AI Fallback Inspector</h3>
                  <p className="text-xs text-slate-400">Demonstrate sequential provider failover and rule-based safe fallback.</p>
                </div>
              </div>
              <button
                onClick={() => setTestModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-4 text-xs">
              <div>
                <label className="font-semibold text-slate-300 block mb-1">Select Scenario to Verify:</label>
                <select
                  value={testScenario}
                  onChange={(e) => setTestScenario(e.target.value)}
                  className={`w-full p-2.5 rounded-xl border ${
                    isDark ? "bg-slate-900 border-slate-700 text-slate-200" : "bg-slate-50 border-slate-300 text-slate-800"
                  }`}
                >
                  <option value="provider1_fail_provider2_success">
                    Scenario A: Provider 1 FAIL → Provider 2 SUCCESS
                  </option>
                  <option value="all_fail_safe_fallback">
                    Scenario B: All 5 Providers FAIL → Safe Fallback Response
                  </option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleRunFallbackTest}
                  disabled={testingFallback}
                  className="px-4 py-2 font-bold rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 hover:bg-amber-500/30 transition-all flex items-center gap-2"
                >
                  {testingFallback ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Shield className="w-3.5 h-3.5" />}
                  Execute Test Scenario
                </button>
              </div>

              {testResult && (
                <div className={`p-4 rounded-2xl border font-mono text-[11px] flex flex-col gap-2 ${
                  isDark ? "bg-slate-900 border-slate-800 text-slate-200" : "bg-slate-50 border-slate-200 text-slate-800"
                }`}>
                  <p className="text-emerald-400 font-bold">✓ Test Completed Successfully!</p>
                  <p><span className="text-slate-400">Scenario:</span> {testResult.scenario}</p>
                  <p><span className="text-slate-400">Provider Selected:</span> <strong className="text-sky-400">{testResult.providerUsed}</strong></p>
                  <p><span className="text-slate-400">Fallback Activated:</span> {String(testResult.fallbackActivated)}</p>
                  <p><span className="text-slate-400">Category:</span> {testResult.result?.category}</p>
                  <p><span className="text-slate-400">Priority:</span> {testResult.result?.priority}</p>
                  <p><span className="text-slate-400">Sentiment:</span> {testResult.result?.sentiment}</p>
                  {testResult.fallbackHistory && testResult.fallbackHistory.length > 0 && (
                    <div className="mt-1 pt-2 border-t border-slate-800">
                      <p className="text-slate-400 mb-1">Failover Events Logged:</p>
                      {testResult.fallbackHistory.map((h, i) => (
                        <p key={i} className="text-red-400">
                          - [{h.provider}] Failed: {h.reason}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
