"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Laptop, CheckCircle2, XCircle, Clock, Video, Users,
  Check, X, RefreshCw, AlertCircle, Loader2, Send,
  Calendar, FileText, Code2, Sparkles, ChevronRight,
  ChevronLeft, Menu, Play, RotateCcw, ShieldCheck,
  Search, MessageSquare, ArrowUpRight, Award, Plus, Trash2, Zap, Bug,
  AlertTriangle, Lock, Star
} from "lucide-react";
import { useTheme } from "@/custom_hook/UseTheme";
import ProtectedRoute from "@/components/ProtectedRoute/page";
import DashboardHeader from "../_components/DashboardHeader";
import ReportBugTab from "@/components/ReportBugTab/page";
import LoginSessionsTab from "@/components/LoginSessionsTab/page";
import { getMeetingLinkStatus } from "../candidate/page";
import { api } from "@/api";

const SIDEBAR_ITEMS = [
  { id: "requests",     label: "Incoming Requests",     icon: MessageSquare, badge: "pendingCount" },
  { id: "availability", label: "Schedule & Slots",      icon: Calendar,       badge: null },
  { id: "profile",      label: "My Specializations",    icon: Code2,          badge: null },
  { id: "bugs",         label: "Report Bug / Issues",   icon: Bug,            badge: null },
  { id: "sessions",     label: "Login Sessions & Security", icon: Laptop,     badge: null },
];

export default function InterviewerDashboard() {
  const router = useRouter();
  const { isDark } = useTheme();

  const [user, setUser]               = useState(null);
  const [activeTab, setActiveTab]     = useState("requests");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [requests, setRequests]       = useState([]);
  const [profile, setProfile]         = useState(null);
  const [loading, setLoading]         = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [statusFilter, setStatusFilter]   = useState("all");
  const [poolFilter, setPoolFilter]       = useState("all"); // "all" | "direct" | "open"
  const [searchQuery, setSearchQuery]     = useState("");
  const [toast, setToast]             = useState(null);

  const [rejectModal, setRejectModal] = useState(null);
  const [rejectNote, setRejectNote]   = useState("");

  const [denyModal, setDenyModal]     = useState(null);
  const [denyReason, setDenyReason]   = useState("");

  const [slotsList, setSlotsList] = useState([]);
  const [newSlot, setNewSlot] = useState("");
  const [slotFrom, setSlotFrom] = useState("17:00");
  const [slotTo, setSlotTo] = useState("18:00");
  const [savingProfile, setSavingProfile] = useState(false);

  // ── Feedback Modal State ──
  const [feedbackModal, setFeedbackModal] = useState(null);
  const [feedbackOverallRating, setFeedbackOverallRating] = useState(8);
  const [feedbackSkillRatings, setFeedbackSkillRatings] = useState([]);
  const [newSkillName, setNewSkillName] = useState("");
  const [newSkillRating, setNewSkillRating] = useState(8);
  const [feedbackRecommendation, setFeedbackRecommendation] = useState("hire");
  const [feedbackStrengths, setFeedbackStrengths] = useState("");
  const [feedbackAreas, setFeedbackAreas] = useState("");
  const [feedbackGeneralNotes, setFeedbackGeneralNotes] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  // ── View Feedback Modal State ──
  const [viewFeedbackModal, setViewFeedbackModal] = useState(null);
  const [loadingFeedbackView, setLoadingFeedbackView] = useState(false);

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  }, []);

  useEffect(() => {
    const session = localStorage.getItem("interviewflow_session");
    if (!session) {
      router.push("/login");
      return;
    }
    const parsed = JSON.parse(session);
    setUser(parsed);
    fetchAllData();
  }, [router]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [reqRes, profileRes] = await Promise.all([
        api.get("/interview-requests/interviewer-requests").catch(() => ({ data: { success: false, data: [] } })),
        api.get("/interviewer/me").catch(() => ({ data: { success: false } })),
      ]);

      const reqJson = reqRes.data;
      const profJson = profileRes.data;

      if (reqJson.success && Array.isArray(reqJson.data)) {
        setRequests(reqJson.data);
      }
      if (profJson.success && profJson.data) {
        setProfile(profJson.data);
        if (Array.isArray(profJson.data.availability)) {
          setSlotsList(profJson.data.availability);
        }
      }
    } catch {
      showToast("error", "Failed to load requests from server.");
    } finally {
      setLoading(false);
    }
  };

  const handleTakeAction = async (requestId, status, note = "") => {
    try {
      setActionLoading(requestId);
      const res = await api.put(`/interview-requests/${requestId}/status`, { status, note });
      const json = res.data;

      if (json.success) {
        showToast("success", `Request marked as ${status}! Candidate notified via email.`);
        setRejectModal(null);
        setRejectNote("");
        fetchAllData();
      } else {
        showToast("error", json.message || "Failed to update status.");
      }
    } catch {
      showToast("error", "Network error updating request status.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleRespondToNewLink = async (requestId, action, denialReason = "") => {
    try {
      setActionLoading(requestId);
      const res = await api.post(`/interview-requests/${requestId}/respond-new-link`, {
        action,
        denialReason,
        durationMinutes: 60,
      });
      const json = res.data;
      if (json.success) {
        showToast(
          "success",
          action === "accept"
            ? "🎉 New Google Meet link granted and activated for candidate (60 min)!"
            : "Meeting link renewal request denied."
        );
        setDenyModal(null);
        setDenyReason("");
        fetchAllData();
      } else {
        showToast("error", json.message || "Failed to respond to link request.");
      }
    } catch (err) {
      showToast("error", err.response?.data?.message || err.message || "Error processing link response.");
    } finally {
      setActionLoading(null);
    }
  };

  // ── Open Feedback Modal for completing an interview ──
  const handleOpenFeedbackModal = (request) => {
    setFeedbackModal(request);
    setFeedbackOverallRating(8);
    setFeedbackRecommendation("hire");
    setFeedbackStrengths("");
    setFeedbackAreas("");
    setFeedbackGeneralNotes("");
    setNewSkillName("");
    setNewSkillRating(8);

    // Auto-seed initial skills from the interview request
    const seeded = [];
    if (request.language && request.language.trim()) {
      seeded.push({ skill: request.language.trim(), rating: 8, notes: "" });
    }
    const topics = Array.isArray(request.topicFocus)
      ? request.topicFocus
      : typeof request.topicFocus === "string"
      ? request.topicFocus.split(",").map((s) => s.trim()).filter(Boolean)
      : [];
    topics.forEach((top) => {
      if (!seeded.some((s) => s.skill.toLowerCase() === top.toLowerCase())) {
        seeded.push({ skill: top, rating: 8, notes: "" });
      }
    });
    if (seeded.length === 0 && request.roleRequirement) {
      seeded.push({ skill: request.roleRequirement.trim(), rating: 8, notes: "" });
    }
    setFeedbackSkillRatings(seeded);
  };

  // Add extra skill to feedback form
  const handleAddFeedbackSkill = () => {
    const trimmed = newSkillName.trim();
    if (!trimmed) return;
    if (feedbackSkillRatings.some((s) => s.skill.toLowerCase() === trimmed.toLowerCase())) {
      showToast("error", `Skill "${trimmed}" is already added.`);
      return;
    }
    setFeedbackSkillRatings((prev) => [
      ...prev,
      { skill: trimmed, rating: Number(newSkillRating) || 8, notes: "" },
    ]);
    setNewSkillName("");
    setNewSkillRating(8);
  };

  // Remove a skill from feedback form
  const handleRemoveFeedbackSkill = (index) => {
    setFeedbackSkillRatings((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Update a skill's rating out of 10
  const handleUpdateSkillRating = (index, rating) => {
    setFeedbackSkillRatings((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, rating: Number(rating) } : item))
    );
  };

  // Submit interview feedback
  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    if (!feedbackModal) return;
    if (feedbackSkillRatings.length === 0) {
      showToast("error", "Please rate at least one skill tested during the interview.");
      return;
    }

    setSubmittingFeedback(true);
    try {
      const res = await api.post(`/interview-requests/${feedbackModal.requestId}/feedback`, {
        overallRating: Number(feedbackOverallRating) || 8,
        skillRatings: feedbackSkillRatings,
        recommendation: feedbackRecommendation,
        strengths: feedbackStrengths,
        areasForImprovement: feedbackAreas,
        generalNotes: feedbackGeneralNotes,
      });

      if (res.data?.success) {
        showToast("success", "🎉 Feedback & skill ratings submitted! Candidate notified.");
        setFeedbackModal(null);
        fetchAllData();
      } else {
        showToast("error", res.data?.message || "Failed to submit feedback.");
      }
    } catch (err) {
      showToast("error", err.response?.data?.message || "Error submitting feedback.");
    } finally {
      setSubmittingFeedback(false);
    }
  };

  // Open modal to view existing feedback
  const handleViewFeedback = async (requestId) => {
    setLoadingFeedbackView(true);
    try {
      const res = await api.get(`/interview-requests/${requestId}/feedback`);
      if (res.data?.success && res.data.data) {
        setViewFeedbackModal(res.data.data);
      } else {
        showToast("error", "No feedback record found for this interview.");
      }
    } catch (err) {
      showToast("error", "Could not load feedback details.");
    } finally {
      setLoadingFeedbackView(false);
    }
  };

  const handleAddSlot = async () => {
    if (!newSlot.trim()) return;
    const updated = [...slotsList, newSlot.trim()];
    setSlotsList(updated);
    setNewSlot("");
    await saveAvailability(updated);
  };

  const handleRemoveSlot = async (idx) => {
    const updated = slotsList.filter((_, i) => i !== idx);
    setSlotsList(updated);
    await saveAvailability(updated);
  };

  const saveAvailability = async (updatedSlots) => {
    try {
      setSavingProfile(true);
      const res = await api.put("/interviewer/me", { availability: updatedSlots });
      const json = res.data;
      if (json.success) {
        showToast("success", "Availability schedule updated!");
      }
    } catch {
      showToast("error", "Failed to update availability.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleToggleMentor = async () => {
    const nextVal = profile?.isMentor === false ? true : false;
    setProfile((prev) => ({ ...prev, isMentor: nextVal }));
    try {
      const res = await api.put("/interviewer/me", { isMentor: nextVal });
      const json = res.data;
      if (json.success) {
        showToast("success", nextVal ? "🌟 1:1 Mentorship enabled! Candidates can book mentorship with you." : "1:1 Mentorship paused.");
      } else {
        showToast("error", json.message || "Failed to update mentor status.");
      }
    } catch {
      showToast("error", "Network error updating mentor setting.");
    }
  };

  if (!user) return null;

  const totalCount     = requests.length;
  const pendingCount   = requests.filter((r) => r.status === "pending").length;
  const acceptedCount  = requests.filter((r) => r.status === "accepted").length;
  const completedCount = requests.filter((r) => r.status === "completed").length;
  const openPoolCount  = requests.filter((r) => r.requestType === "open" || !r.interviewerUserId).length;
  const directCount    = requests.filter((r) => r.requestType === "direct" && r.interviewerUserId).length;

  const filteredRequests = requests.filter((req) => {
    const byStatus = statusFilter === "all" ? true : req.status === statusFilter;
    const isOpen = req.requestType === "open" || !req.interviewerUserId;
    const byPool =
      poolFilter === "all"
        ? true
        : poolFilter === "open"
        ? isOpen
        : !isOpen;

    const q = searchQuery.toLowerCase();
    const matchesSearch =
      (req.candidateUser?.firstName && req.candidateUser.firstName.toLowerCase().includes(q)) ||
      (req.candidateUser?.email && req.candidateUser.email.toLowerCase().includes(q)) ||
      (req.roleRequirement && req.roleRequirement.toLowerCase().includes(q)) ||
      (req.roomCode && req.roomCode.toLowerCase().includes(q));
    return byStatus && byPool && matchesSearch;
  });

  const pageBg  = isDark ? "bg-black text-zinc-50" : "bg-white text-zinc-950";
  const sideBg  = isDark ? "bg-zinc-950 border-white/10" : "bg-white border-zinc-200";
  const cardBg  = isDark ? "bg-zinc-950 border-white/10 text-zinc-50" : "bg-white border-zinc-200 text-zinc-950";
  const innerBg = isDark ? "bg-zinc-900 border-white/10" : "bg-zinc-50 border-zinc-200";

  return (
    <ProtectedRoute allowedRoles={["interviewer"]}>
      <div className={`flex h-screen overflow-hidden transition-colors ${isDark ? "bg-black text-zinc-50" : "bg-white text-zinc-950"}`}>
        {/* Sidebar */}
        <aside className={`${sidebarOpen ? "w-56" : "w-16"} hidden lg:flex flex-col flex-shrink-0 h-screen sticky top-0 border-r transition-all duration-300 overflow-hidden ${
          isDark ? "bg-zinc-950 border-white/10 text-zinc-50" : "bg-white border-zinc-200 text-zinc-950"
        }`}>
          {/* Logo */}
          <div className="flex items-center gap-2.5 h-14 px-4 border-b border-inherit flex-shrink-0">
            <div className={`h-8 w-8 flex-shrink-0 rounded-xl flex items-center justify-center font-black text-xs shadow-xs ${
              isDark ? "bg-white text-black" : "bg-zinc-950 text-white"
            }`}>iF</div>
            {sidebarOpen && (
              <span className="font-extrabold text-sm tracking-tight whitespace-nowrap">
                Interview<span className={isDark ? "text-zinc-400" : "text-zinc-500"}>Flow</span>
              </span>
            )}
          </div>
          {/* Nav Items */}
          <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
            {SIDEBAR_ITEMS.map((tab) => { const Icon = tab.icon; const isActive = activeTab === tab.id; return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} title={tab.label}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium cursor-pointer ${
                  !sidebarOpen ? "justify-center !px-0" : ""
                } ${
                  isActive
                    ? isDark ? "bg-white text-black font-semibold shadow-xs" : "bg-zinc-950 text-white font-semibold shadow-xs"
                    : isDark ? "text-zinc-400 hover:bg-white/5 hover:text-white" : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
                }`}>
                <Icon className="h-4.5 w-4.5 flex-shrink-0" />
                {sidebarOpen && <span className="whitespace-nowrap truncate text-xs">{tab.label}</span>}
                {sidebarOpen && tab.id === "requests" && (
                  <span className={`ml-auto text-[10px] px-2 py-0.5 rounded-full font-black ${
                    isActive
                      ? isDark ? "bg-black/15 text-black" : "bg-white/20 text-white"
                      : pendingCount > 0
                      ? isDark ? "bg-amber-500/20 text-amber-300 animate-pulse" : "bg-amber-100 text-amber-800 animate-pulse"
                      : isDark ? "bg-zinc-800 text-zinc-200" : "bg-zinc-200 text-zinc-800"
                  }`}>
                    {pendingCount > 0 ? `${pendingCount} new` : requests.length}
                  </span>
                )}
                {sidebarOpen && tab.id === "availability" && (
                  <span className={`ml-auto text-[10px] px-2 py-0.5 rounded-full font-black ${
                    isActive
                      ? isDark ? "bg-black/15 text-black" : "bg-white/20 text-white"
                      : isDark ? "bg-zinc-800 text-zinc-200" : "bg-zinc-200 text-zinc-800"
                  }`}>
                    {slotsList.length}
                  </span>
                )}
              </button>
            )})}
          </nav>
          {/* Bottom toggle */}
          <div className={`p-3 border-t ${isDark ? "border-white/10" : "border-zinc-200"}`}>
            <button onClick={() => setSidebarOpen(!sidebarOpen)}
              className={`w-full flex items-center justify-center h-9 rounded-xl border text-xs font-bold transition-all ${
                isDark ? "border-white/10 bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800" : "border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
              }`}>
              {sidebarOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </button>
          </div>
        </aside>

        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <DashboardHeader title="Interviewer Portal" roleBadge="Interviewer" />

          {/* Toast */}
          {toast && (
            <div className={`fixed top-5 right-5 z-[100] flex items-center gap-3 px-5 py-3 rounded-2xl shadow-2xl text-sm font-bold border ${
              toast.type === "success"
                ? isDark ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-300" : "bg-emerald-50 border-emerald-200 text-emerald-800"
                : isDark ? "bg-red-500/20 border-red-400/40 text-red-300" : "bg-red-50 border-red-200 text-red-800"
            }`}>
              {toast.type === "success" ? <Check className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
              {toast.message}
            </div>
          )}

          <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">

          {/* Mobile Drawer */}
          <div className="md:hidden flex items-center justify-between pb-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold ${
                isDark ? "border-white/15 text-zinc-100 bg-zinc-900" : "border-zinc-200 text-zinc-900 bg-zinc-100"
              }`}
            >
              <Menu className="h-4 w-4" /> Menu Navigation
            </button>
            <span className={`text-xs font-bold ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>
              {SIDEBAR_ITEMS.find((t) => t.id === activeTab)?.label}
            </span>
          </div>

          {mobileMenuOpen && (
            <div className={`md:hidden p-4 rounded-3xl border mb-4 space-y-2 ${cardBg}`}>
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                      active
                        ? isDark ? "bg-white text-black" : "bg-zinc-950 text-white"
                        : isDark ? "text-zinc-300 hover:bg-white/5" : "text-zinc-700 hover:bg-zinc-100"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className={`text-xl font-extrabold flex items-center gap-2 ${isDark ? "text-white" : "text-zinc-950"}`}>
                Interviewer Command Center
                {pendingCount > 0 && (
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-black border ${
                    isDark ? "border-amber-400/30 bg-amber-400/10 text-amber-300" : "border-amber-300 bg-amber-50 text-amber-800"
                  }`}>
                    {pendingCount} Action Required
                  </span>
                )}
              </h1>
              <p className={`text-xs mt-0.5 ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>{user.email} • Review candidate interview requests and conduct Google Meet sessions</p>
            </div>

            <button
              onClick={() => fetchAllData(token)}
              className={`flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl border transition-colors self-start sm:self-auto cursor-pointer ${
                isDark ? "border-white/10 hover:bg-zinc-900 text-zinc-300" : "border-zinc-200 hover:bg-zinc-100 text-zinc-700"
              }`}
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>

          {/* Verification status banner */}
          {!profile?.isVerified ? (
            <div className={`p-5 rounded-3xl border shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in duration-300 ${
              isDark ? "border-amber-500/30 bg-amber-500/10 text-amber-200" : "border-amber-200 bg-amber-50 text-amber-900"
            }`}>
              <div className="flex items-start gap-3.5">
                <div className={`p-2.5 rounded-2xl border shrink-0 ${
                  isDark ? "bg-amber-500/20 text-amber-400 border-amber-500/30" : "bg-amber-100 text-amber-700 border-amber-300"
                }`}>
                  <Clock className="h-6 w-6 animate-pulse" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-amber-400 text-black uppercase tracking-wider">
                      ⏳ Pending Super Admin Approval
                    </span>
                  </div>
                  <h3 className={`text-sm sm:text-base font-extrabold ${isDark ? "text-white" : "text-zinc-950"}`}>
                    Your Interviewer Profile is Currently Under Review
                  </h3>
                  <p className={`text-xs max-w-2xl leading-relaxed ${isDark ? "text-amber-200/80" : "text-amber-800"}`}>
                    The Super Admin is reviewing your technical credentials and background. Once approved, your account status will automatically transition to <strong className={`font-black ${isDark ? "text-white" : "text-zinc-950"}`}>Active &amp; Verified</strong>, unlocking full candidate matching and session management.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
                <span className={`text-[11px] font-mono font-bold px-3 py-1.5 rounded-xl border ${
                  isDark ? "bg-zinc-950 border-amber-500/30 text-amber-300" : "bg-white border-amber-300 text-amber-800"
                }`}>
                  Status: Pending Approval
                </span>
              </div>
            </div>
          ) : (
            <div className={`p-4 rounded-3xl border flex items-center justify-between gap-3 animate-in fade-in duration-300 ${
              isDark ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200" : "border-emerald-200 bg-emerald-50 text-emerald-900"
            }`}>
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-2xl border ${
                  isDark ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : "bg-emerald-100 text-emerald-700 border-emerald-300"
                }`}>
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <span className={`text-xs font-extrabold flex items-center gap-1.5 ${isDark ? "text-white" : "text-zinc-950"}`}>
                    Account Verified by Super Admin <span className="text-[10px] font-black px-2 py-0.2 rounded-full bg-emerald-500 text-black uppercase">Active</span>
                  </span>
                  <p className={`text-[11px] ${isDark ? "text-emerald-300/80" : "text-emerald-800"}`}>You are an active interviewer. You can accept technical mock requests and launch Google Meet calls.</p>
                </div>
              </div>
            </div>
          )}

          {/* Incoming requests */}
          {activeTab === "requests" && (
            <div className="space-y-6">

              {/* 4 Overview Stat Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                {[
                  { label: "Total Requests", value: totalCount, icon: FileText },
                  { label: "Pending Actions", value: pendingCount, icon: Clock },
                  { label: "Accepted & Live", value: acceptedCount, icon: CheckCircle2 },
                  { label: "Completed Rounds", value: completedCount, icon: ShieldCheck },
                ].map((stat, idx) => {
                  const Icon = stat.icon;
                  return (
                    <div key={idx} className={`p-4 sm:p-5 rounded-2xl border ${cardBg} space-y-1 shadow-xs transition-all ${
                      isDark ? "hover:border-white/30" : "hover:border-zinc-400"
                    }`}>
                      <div className="flex items-center justify-between">
                        <span className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>{stat.label}</span>
                        <Icon className={`h-4 w-4 ${isDark ? "text-zinc-300" : "text-zinc-700"}`} />
                      </div>
                      <p className={`text-2xl font-black ${isDark ? "text-white" : "text-zinc-950"}`}>{stat.value}</p>
                    </div>
                  );
                })}
              </div>

              {/* Filter Tabs & Search Bar */}
              <div className={`p-5 rounded-3xl border shadow-sm space-y-4 ${cardBg}`}>
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  {/* Status & Pool Filter Pills */}
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Status Pills */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                      {[
                        { id: "all", label: "All Status", count: totalCount },
                        { id: "pending", label: "Pending", count: pendingCount },
                        { id: "accepted", label: "Accepted", count: acceptedCount },
                        { id: "completed", label: "Completed", count: completedCount },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          onClick={() => setStatusFilter(tab.id)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer ${
                            statusFilter === tab.id
                              ? isDark ? "bg-white text-black shadow-xs" : "bg-zinc-950 text-white shadow-xs"
                              : isDark
                              ? "text-zinc-400 hover:text-white hover:bg-white/5 border border-white/10"
                              : "text-zinc-600 hover:bg-zinc-100 border border-zinc-200"
                          }`}
                        >
                          <span>{tab.label}</span>
                          <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                            statusFilter === tab.id
                              ? isDark ? "bg-black/15 text-black" : "bg-white/20 text-white"
                              : isDark ? "bg-zinc-800 text-zinc-300" : "bg-zinc-200 text-zinc-700"
                          }`}>{tab.count}</span>
                        </button>
                      ))}
                    </div>

                    <div className={`hidden sm:block h-5 w-px mx-1 ${isDark ? "bg-white/10" : "bg-zinc-200"}`} />

                    {/* Source / Pool Pills */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setPoolFilter("all")}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all border cursor-pointer ${
                          poolFilter === "all"
                            ? isDark ? "bg-white text-black border-white" : "bg-zinc-950 text-white border-zinc-950"
                            : isDark ? "text-zinc-400 hover:text-white border-transparent hover:bg-white/5" : "text-zinc-600 hover:text-zinc-950 border-transparent hover:bg-zinc-100"
                        }`}
                      >
                        All Sources ({totalCount})
                      </button>
                      <button
                        onClick={() => setPoolFilter("direct")}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all border flex items-center gap-1 cursor-pointer ${
                          poolFilter === "direct"
                            ? isDark ? "bg-white text-black border-white" : "bg-zinc-950 text-white border-zinc-950"
                            : isDark ? "text-zinc-300 hover:bg-white/5 border-white/10" : "text-zinc-700 hover:bg-zinc-100 border-zinc-200"
                        }`}
                      >
                        🎯 Direct ({directCount})
                      </button>
                      <button
                        onClick={() => setPoolFilter("open")}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all border flex items-center gap-1 cursor-pointer ${
                          poolFilter === "open"
                            ? isDark ? "bg-white text-black border-white" : "bg-zinc-950 text-white border-zinc-950"
                            : isDark ? "text-zinc-300 hover:bg-white/5 border-white/10" : "text-zinc-700 hover:bg-zinc-100 border-zinc-200"
                        }`}
                      >
                        ⚡ Matching Pool ({openPoolCount})
                      </button>
                    </div>
                  </div>

                  {/* Search Input */}
                  <div className="relative w-full lg:w-64">
                    <Search className={`absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 ${isDark ? "text-zinc-400" : "text-zinc-500"}`} />
                    <input
                      type="text"
                      placeholder="Search candidate, role, room..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className={`w-full pl-9 pr-3 py-1.5 rounded-xl border text-xs outline-none ${
                        isDark ? "bg-zinc-900 border-white/10 text-white placeholder-zinc-500 focus:border-white/40" : "bg-zinc-50 border-zinc-200 text-zinc-950 placeholder-zinc-400 focus:border-zinc-950"
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* Requests List */}
              {loading ? (
                <div className="flex items-center justify-center py-24">
                  <Loader2 className={`h-8 w-8 animate-spin ${isDark ? "text-white" : "text-zinc-950"}`} />
                </div>
              ) : filteredRequests.length === 0 ? (
                <div className={`p-16 text-center rounded-3xl border ${cardBg} space-y-3`}>
                  <MessageSquare className={`h-10 w-10 mx-auto ${isDark ? "text-zinc-500" : "text-zinc-400"}`} />
                  <h4 className={`text-sm font-extrabold ${isDark ? "text-zinc-100" : "text-zinc-900"}`}>No Interview Requests Found</h4>
                  <p className={`text-xs max-w-sm mx-auto ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
                    {statusFilter === "all" && poolFilter === "all"
                      ? "You haven't received any candidate interview requests yet. Keep your availability updated."
                      : `No requests match the selected filters.`}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredRequests.map((req) => {
                    const cName = req.candidateUser?.firstName
                      ? `${req.candidateUser.firstName} ${req.candidateUser.lastName || ""}`.trim()
                      : req.candidateUser?.username || "Candidate";
                    const cEmail = req.candidateUser?.email || "";
                    const topics = Array.isArray(req.topicFocus) ? req.topicFocus : [req.topicFocus].filter(Boolean);
                    const isOpenPool = req.requestType === "open" || !req.interviewerUserId;
                    const isPending = req.status === "pending";
                    const isAccepted = req.status === "accepted";
                    const isCompleted = req.status === "completed";
                    const isRejected = req.status === "rejected";

                    return (
                      <div
                        key={req.requestId}
                        className={`p-6 rounded-3xl border shadow-sm transition-all space-y-4 ${cardBg} ${
                          isPending
                            ? isDark ? "border-amber-500/40 hover:border-amber-400" : "border-amber-300 hover:border-amber-400"
                            : isAccepted
                            ? isDark ? "border-emerald-500/40 hover:border-emerald-400" : "border-emerald-300 hover:border-emerald-400"
                            : ""
                        }`}
                      >
                        {/* Header: Candidate Info & Status Pill */}
                        <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4 ${
                          isDark ? "border-white/10" : "border-zinc-200"
                        }`}>
                          <div className="flex items-center gap-3">
                            <div className={`h-12 w-12 rounded-2xl shadow-xs flex items-center justify-center shrink-0 font-black text-base ${
                              isDark ? "bg-white text-black" : "bg-zinc-950 text-white"
                            }`}>
                              {cName[0]?.toUpperCase()}
                            </div>
                            <div>
                              <h3 className={`font-extrabold text-sm flex flex-wrap items-center gap-2 ${isDark ? "text-white" : "text-zinc-950"}`}>
                                {cName}

                                {/* Request Type Pill */}
                                <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border ${
                                  isDark ? "bg-white/10 text-zinc-200 border-white/15" : "bg-zinc-100 text-zinc-700 border-zinc-200"
                                }`}>
                                  {isOpenPool ? "⚡ Matching Open Pool" : "🎯 Direct Request"}
                                </span>

                                {/* Status Pill */}
                                <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase border ${
                                  isPending
                                    ? isDark ? "bg-amber-500/20 text-amber-300 border-amber-400/40" : "bg-amber-50 text-amber-700 border-amber-200"
                                    : isAccepted
                                    ? isDark ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/40" : "bg-emerald-50 text-emerald-700 border-emerald-200"
                                    : isCompleted
                                    ? isDark ? "bg-white/10 text-zinc-100 border-white/20" : "bg-zinc-200 text-zinc-900 border-zinc-300"
                                    : isDark ? "bg-red-500/20 text-red-300 border-red-400/40" : "bg-red-50 text-red-700 border-red-200"
                                }`}>
                                  {req.status}
                                </span>
                              </h3>
                              <p className={`text-xs ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>{cEmail} • Requested on {new Date(req.createdAt).toLocaleDateString()}</p>
                            </div>
                          </div>

                          {/* Room Code Badge */}
                          <div className={`px-3 py-1.5 rounded-xl border flex items-center gap-2 ${innerBg}`}>
                            <span className={`text-[10px] uppercase font-bold ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>Room Code:</span>
                            <span className={`font-mono font-bold text-xs ${isDark ? "text-white" : "text-zinc-950"}`}>{req.roomCode}</span>
                          </div>
                        </div>

                        {/* Request Details Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                          <div className={`p-3 rounded-xl border space-y-1 ${innerBg}`}>
                            <span className={`text-[10px] font-bold uppercase ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>Target Role</span>
                            <p className={`font-extrabold text-xs ${isDark ? "text-zinc-100" : "text-zinc-900"}`}>{req.roleRequirement}</p>
                          </div>

                          <div className={`p-3 rounded-xl border space-y-1 ${innerBg}`}>
                            <span className={`text-[10px] font-bold uppercase ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>Coding Language</span>
                            <p className={`font-mono font-bold text-xs ${isDark ? "text-white" : "text-zinc-950"}`}>{req.language || "JavaScript"}</p>
                          </div>

                          <div className={`p-3 rounded-xl border space-y-1 ${innerBg}`}>
                            <span className={`text-[10px] font-bold uppercase ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>Scheduled Time</span>
                            <p className={`font-bold text-xs ${isDark ? "text-zinc-100" : "text-zinc-900"}`}>
                              📅 {req.scheduledDate} ({req.scheduledTime})
                            </p>
                          </div>

                          <div className={`p-3 rounded-xl border space-y-1 ${innerBg}`}>
                            <span className={`text-[10px] font-bold uppercase ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>Focus Topics</span>
                            <div className="flex flex-wrap gap-1 mt-0.5">
                              {topics.map((t, i) => (
                                <span key={i} className={`text-[10px] px-1.5 py-0.2 rounded font-bold border ${
                                  isDark ? "bg-white/10 text-zinc-200 border-white/15" : "bg-white text-zinc-800 border-zinc-300"
                                }`}>
                                  {t}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Candidate Note if present */}
                        {req.candidateNotes && (
                          <div className={`p-3.5 rounded-xl border text-xs ${innerBg}`}>
                            <span className={`text-[10px] font-bold uppercase block mb-0.5 ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>Candidate Note:</span>
                            <p className={`leading-relaxed italic ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>"{req.candidateNotes}"</p>
                          </div>
                        )}

                        {/* Candidate Link Renewal Request Banner */}
                        {(req.newLinkRequested || req.newLinkStatus === "pending") && (
                          <div className={`p-4 rounded-2xl border space-y-2.5 ${
                            isDark ? "border-amber-500/40 bg-amber-500/10 text-amber-300" : "border-amber-300 bg-amber-50 text-amber-900"
                          }`}>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2 font-black text-xs">
                                <AlertTriangle className="h-4 w-4" />
                                <span>Candidate Requested New Google Meet Link / Extension</span>
                              </div>
                              <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-mono font-black border ${
                                isDark ? "bg-amber-400/20 text-amber-300 border-amber-400/30" : "bg-amber-100 text-amber-900 border-amber-300"
                              }`}>
                                Action Needed
                              </span>
                            </div>
                            {req.newLinkReason && (
                              <p className={`text-xs italic p-3 rounded-xl border ${
                                isDark ? "text-amber-100/90 bg-zinc-950 border-amber-500/20" : "text-amber-900 bg-white border-amber-200"
                              }`}>
                                "{req.newLinkReason}"
                              </p>
                            )}
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <button
                                onClick={() => handleRespondToNewLink(req.requestId, "accept")}
                                disabled={actionLoading === req.requestId}
                                className={`px-4 py-2 rounded-xl font-black text-xs shadow-xs flex items-center gap-1.5 transition-all ${
                                  isDark ? "bg-white text-black hover:bg-zinc-200" : "bg-zinc-950 text-white hover:bg-zinc-800"
                                }`}
                              >
                                {actionLoading === req.requestId ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                                Accept &amp; Grant New Link (60 Min)
                              </button>
                              <button
                                onClick={() => { setDenyModal(req); setDenyReason(""); }}
                                disabled={actionLoading === req.requestId}
                                className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
                                  isDark ? "border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20" : "border-red-300 bg-white text-red-700 hover:bg-red-50"
                                }`}
                              >
                                <X className="h-3.5 w-3.5" /> Deny Request
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Actions Toolbar */}
                        <div className={`flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t ${isDark ? "border-white/10" : "border-zinc-200"}`}>
                          {isPending && (
                            <>
                              {!isOpenPool && (
                                <button
                                  onClick={() => setRejectModal(req)}
                                  disabled={actionLoading === req.requestId}
                                  className={`px-4 py-2 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
                                    isDark ? "border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20" : "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                                  }`}
                                >
                                  <X className="h-3.5 w-3.5" /> Decline / Reject
                                </button>
                              )}
                              <button
                                onClick={() => handleTakeAction(req.requestId, "accepted")}
                                disabled={actionLoading === req.requestId}
                                className={`px-5 py-2 rounded-xl font-extrabold text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer ${
                                  isDark ? "bg-white text-black hover:bg-zinc-200" : "bg-zinc-950 text-white hover:bg-zinc-800"
                                }`}
                              >
                                {actionLoading === req.requestId ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : isOpenPool ? (
                                  <Zap className="h-3.5 w-3.5 fill-current" />
                                ) : (
                                  <Check className="h-3.5 w-3.5" />
                                )}
                                {isOpenPool ? "⚡ Accept & Claim Interview" : "Accept & Confirm"}
                              </button>
                            </>
                          )}

                          {isAccepted && (() => {
                            const linkState = getMeetingLinkStatus(req);
                            if (linkState.state === "UPCOMING") {
                              return (
                                <div className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 shadow-xs ${
                                  isDark ? "bg-amber-500/10 border-amber-500/30 text-amber-300" : "bg-amber-50 border-amber-200 text-amber-800"
                                }`}>
                                  <Lock className="h-3.5 w-3.5" />
                                  <span>{linkState.label}</span>
                                </div>
                              );
                            }
                            if (linkState.state === "ACTIVE" && req.meetingLink) {
                              return (
                                <a
                                  href={req.meetingLink}
                                  target="_blank"
                                  rel="noreferrer"
                                  className={`px-4 py-2 rounded-xl font-black text-xs shadow-xs transition-all flex items-center gap-1.5 animate-pulse ${
                                    isDark ? "bg-white text-black hover:bg-zinc-200" : "bg-zinc-950 text-white hover:bg-zinc-800"
                                  }`}
                                >
                                  <Video className="h-3.5 w-3.5 fill-current" /> Join Google Meet Call
                                </a>
                              );
                            }
                            if (linkState.state === "EXPIRED_UNCOMPLETED") {
                              return (
                                <span className={`text-[11px] font-bold flex items-center gap-1 ${isDark ? "text-amber-400" : "text-amber-700"}`}>
                                  <AlertTriangle className="h-3.5 w-3.5" /> Slot Expired • Please Mark Complete
                                </span>
                              );
                            }
                            return null;
                          })()}

                          {isAccepted && (
                            <button
                              onClick={() => handleOpenFeedbackModal(req)}
                              disabled={actionLoading === req.requestId}
                              className={`px-4 py-2 rounded-xl border font-extrabold text-xs shadow-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                                isDark ? "border-white/15 bg-zinc-900 text-white hover:bg-zinc-800" : "border-zinc-300 bg-zinc-100 text-zinc-900 hover:bg-zinc-200"
                              }`}
                            >
                              <Award className="h-3.5 w-3.5" /> Complete &amp; Submit Feedback
                            </button>
                          )}

                          {isCompleted && (
                            <div className="flex items-center gap-2">
                              <span className={`text-xs font-bold flex items-center gap-1 ${isDark ? "text-emerald-400" : "text-emerald-700"}`}>
                                <CheckCircle2 className="h-4 w-4" /> Completed
                              </span>
                              <button
                                onClick={() => handleViewFeedback(req.requestId)}
                                className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
                                  isDark ? "bg-zinc-900 border-white/15 text-zinc-200 hover:bg-zinc-800" : "bg-zinc-100 border-zinc-300 text-zinc-800 hover:bg-zinc-200"
                                }`}
                              >
                                <FileText className="h-3 w-3" /> View Feedback
                              </button>
                            </div>
                          )}

                          {isRejected && (
                            <span className={`text-xs font-bold flex items-center gap-1 ${isDark ? "text-red-400" : "text-red-700"}`}>
                              <XCircle className="h-4 w-4" /> Request Declined
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Schedule and slots */}
          {activeTab === "availability" && (
            <div className="space-y-6">
              <div className={`p-6 rounded-3xl border shadow-sm space-y-5 ${cardBg}`}>
                <div className={`border-b pb-3 ${isDark ? "border-white/10" : "border-zinc-200"}`}>
                  <h2 className={`text-base font-extrabold flex items-center gap-2 ${isDark ? "text-white" : "text-zinc-950"}`}>
                    <Calendar className="h-5 w-5" /> Manage Availability Slots
                  </h2>
                  <p className={`text-xs mt-0.5 ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>Candidates see these exact time slots and choose from them when requesting 1-to-1 interviews with you</p>
                </div>

                {/* Custom Start Time & End Time Range Builder */}
                <div className={`p-5 rounded-2xl border space-y-4 ${innerBg}`}>
                  <div>
                    <h3 className={`text-sm font-extrabold ${isDark ? "text-white" : "text-zinc-950"}`}>Create Custom Availability Time Slot</h3>
                    <p className={`text-xs mt-0.5 ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>Select your start and end time (e.g. 5:00 - 6:00, 10:00 - 11:00) to add to your schedule:</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                    <div className="sm:col-span-5 space-y-1">
                      <span className={`text-[10px] uppercase font-bold ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>Start Time</span>
                      <input
                        type="time"
                        value={slotFrom}
                        onChange={(e) => setSlotFrom(e.target.value)}
                        className={`w-full rounded-xl border px-3.5 py-2.5 text-xs outline-none ${
                          isDark ? "bg-zinc-950 border-white/10 text-white" : "bg-white border-zinc-200 text-zinc-950"
                        }`}
                      />
                    </div>

                    <div className="sm:col-span-5 space-y-1">
                      <span className={`text-[10px] uppercase font-bold ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>End Time</span>
                      <input
                        type="time"
                        value={slotTo}
                        onChange={(e) => setSlotTo(e.target.value)}
                        className={`w-full rounded-xl border px-3.5 py-2.5 text-xs outline-none ${
                          isDark ? "bg-zinc-950 border-white/10 text-white" : "bg-white border-zinc-200 text-zinc-950"
                        }`}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (!slotFrom || !slotTo) return;
                          const formatTime = (t) => {
                            const [h, m] = t.split(":");
                            let hour = parseInt(h, 10);
                            const ampm = hour >= 12 ? "PM" : "AM";
                            hour = hour % 12 || 12;
                            return `${hour}:${m} ${ampm}`;
                          };
                          const range = `${formatTime(slotFrom)} - ${formatTime(slotTo)}`;
                          if (!slotsList.includes(range)) {
                            const updated = [...slotsList, range];
                            setSlotsList(updated);
                            saveAvailability(updated);
                            showToast("success", `Added slot: ${range}`);
                          } else {
                            showToast("error", "This slot is already added.");
                          }
                        }}
                        className={`w-full py-2.5 rounded-xl font-extrabold text-xs shadow-xs flex items-center justify-center gap-1.5 cursor-pointer ${
                          isDark ? "bg-white text-black hover:bg-zinc-200" : "bg-zinc-950 text-white hover:bg-zinc-800"
                        }`}
                      >
                        <Plus className="h-4 w-4" /> Add Slot
                      </button>
                    </div>
                  </div>

                  {/* Or Type Flexible Custom Slot */}
                  <div className={`pt-2 border-t space-y-1.5 ${isDark ? "border-white/10" : "border-zinc-200"}`}>
                    <span className={`text-[10px] uppercase font-bold ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>Or Type Custom Slot Name (e.g. "05:00 PM - 06:00 PM", "10:00 AM - 11:00 AM")</span>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="e.g. 05:00 PM - 06:00 PM or 10:00 AM - 11:00 AM..."
                        value={newSlot}
                        onChange={(e) => setNewSlot(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddSlot();
                          }
                        }}
                        className={`flex-1 rounded-xl border px-3.5 py-2.5 text-xs outline-none ${
                          isDark ? "bg-zinc-950 border-white/10 text-white placeholder-zinc-500" : "bg-white border-zinc-200 text-zinc-950 placeholder-zinc-400"
                        }`}
                      />
                      <button
                        onClick={handleAddSlot}
                        disabled={savingProfile}
                        className={`px-4 py-2.5 rounded-xl font-extrabold text-xs shadow-xs flex items-center gap-1.5 cursor-pointer ${
                          isDark ? "bg-white text-black hover:bg-zinc-200" : "bg-zinc-950 text-white hover:bg-zinc-800"
                        }`}
                      >
                        <Plus className="h-4 w-4" /> Add
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <span className={`text-[10px] font-bold uppercase ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>Current Active Slots ({slotsList.length})</span>
                  {slotsList.length === 0 ? (
                    <p className={`text-xs italic ${isDark ? "text-zinc-500" : "text-zinc-400"}`}>No availability slots added yet. Add slots above.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {slotsList.map((slot, i) => (
                        <div key={i} className={`p-3 rounded-xl border flex items-center justify-between ${innerBg}`}>
                          <span className={`text-xs font-mono font-bold ${isDark ? "text-white" : "text-zinc-950"}`}>🕒 {slot}</span>
                          <button
                            onClick={() => handleRemoveSlot(i)}
                            className={`p-1 rounded transition-colors ${isDark ? "text-zinc-400 hover:text-red-400" : "text-zinc-500 hover:text-red-600"}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Specializations and profile */}
          {activeTab === "profile" && (
            <div className="space-y-6">
              <div className={`p-6 rounded-3xl border shadow-sm space-y-4 ${cardBg}`}>
                <div className={`flex items-center justify-between border-b pb-3 ${isDark ? "border-white/10" : "border-zinc-200"}`}>
                  <div>
                    <h2 className={`text-base font-extrabold ${isDark ? "text-white" : "text-zinc-950"}`}>My Specializations &amp; Profile</h2>
                    <p className={`text-xs ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>Technical domains candidates match with you on</p>
                  </div>
                  <button
                    onClick={() => router.push("/profile")}
                    className={`text-xs font-bold hover:underline flex items-center gap-1 ${isDark ? "text-zinc-200" : "text-zinc-800"}`}
                  >
                    Edit on Profile Page <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <div className={`p-4 rounded-2xl border space-y-1 ${innerBg}`}>
                    <span className={`text-[10px] uppercase font-bold ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>Job Title / Seniority</span>
                    <p className={`font-extrabold ${isDark ? "text-white" : "text-zinc-950"}`}>{profile?.title || "Senior Software Engineer"}</p>
                  </div>

                  <div className={`p-4 rounded-2xl border space-y-1 ${innerBg}`}>
                    <span className={`text-[10px] uppercase font-bold ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>Current Tech Company</span>
                    <p className={`font-extrabold ${isDark ? "text-white" : "text-zinc-950"}`}>{profile?.company || profile?.companyProfile?.companyName || "Tech Industry Leader"}</p>
                  </div>

                  <div className={`p-4 rounded-2xl border space-y-1 ${innerBg}`}>
                    <span className={`text-[10px] uppercase font-bold ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>Domain / Experience</span>
                    <p className={`font-extrabold ${isDark ? "text-white" : "text-zinc-950"}`}>{profile?.department || "Engineering"} • {profile?.experience || "5+ Years"}</p>
                  </div>

                  <div className={`p-4 rounded-2xl border space-y-1 ${innerBg}`}>
                    <span className={`text-[10px] uppercase font-bold ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>Verification Status</span>
                    {profile?.isVerified ? (
                      <p className={`font-extrabold flex items-center gap-1 ${isDark ? "text-emerald-400" : "text-emerald-700"}`}>
                        <CheckCircle2 className="h-4 w-4" /> Verified Expert (Active)
                      </p>
                    ) : (
                      <p className={`font-extrabold flex items-center gap-1 ${isDark ? "text-amber-400" : "text-amber-700"}`}>
                        <Clock className="h-4 w-4 animate-pulse" /> Pending Review
                      </p>
                    )}
                  </div>
                </div>

                <div className={`p-4 rounded-2xl border space-y-2 ${innerBg}`}>
                  <span className={`text-[10px] uppercase font-bold ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>Specialization Tags</span>
                  <div className="flex flex-wrap gap-1.5">
                    {Array.isArray(profile?.specialization) && profile.specialization.length > 0 ? (
                      profile.specialization.map((s, i) => (
                        <span key={i} className={`px-2.5 py-1 rounded-xl border text-xs font-bold ${
                          isDark ? "bg-white/10 border-white/15 text-zinc-200" : "bg-white border-zinc-300 text-zinc-800"
                        }`}>
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className={`text-xs italic ${isDark ? "text-zinc-500" : "text-zinc-400"}`}>No specializations added. Update on profile page.</span>
                    )}
                  </div>
                </div>

                {/* 1:1 Guidance & Mentorship Toggle Card */}
                <div className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${innerBg}`}>
                  <div className="flex items-start gap-3.5">
                    <div className={`p-3 rounded-2xl border ${
                      profile?.isMentor !== false
                        ? isDark ? "bg-white text-black border-white" : "bg-zinc-950 text-white border-zinc-950"
                        : isDark ? "bg-zinc-950 text-zinc-400 border-white/10" : "bg-white text-zinc-500 border-zinc-200"
                    }`}>
                      <Sparkles className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className={`font-extrabold text-sm ${isDark ? "text-white" : "text-zinc-950"}`}>Work as 1 : 1 Career &amp; Technical Mentor</h3>
                        {profile?.isMentor !== false ? (
                          <span className={`text-[10px] px-2 py-0.5 rounded-full border font-bold ${
                            isDark ? "bg-white/10 border-white/15 text-zinc-200" : "bg-zinc-200 border-zinc-300 text-zinc-800"
                          }`}>
                            🌟 Active 1:1 Mentor (Default: ON)
                          </span>
                        ) : (
                          <span className={`text-[10px] px-2 py-0.5 rounded-full border font-bold ${
                            isDark ? "bg-zinc-800 border-white/10 text-zinc-400" : "bg-zinc-200 border-zinc-300 text-zinc-600"
                          }`}>
                            Mentorship Paused
                          </span>
                        )}
                      </div>
                      <p className={`text-xs max-w-xl leading-relaxed ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
                        Allow candidates to discover your profile in the 1:1 Guidance &amp; Mentorship directory and book 1-on-1 career roadmap, system design, and mock interview video sessions on Google Meet.
                      </p>
                    </div>
                  </div>

                  {/* Toggle Switch */}
                  <label className="relative inline-flex items-center cursor-pointer self-start sm:self-auto shrink-0">
                    <input
                      type="checkbox"
                      checked={profile?.isMentor !== false}
                      onChange={handleToggleMentor}
                      className="sr-only peer"
                    />
                    <div className={`w-12 h-6 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:rounded-full after:h-5 after:w-5 after:transition-all ${
                      isDark
                        ? "bg-zinc-700 peer-checked:bg-white after:bg-black peer-checked:after:bg-black"
                        : "bg-zinc-300 peer-checked:bg-zinc-950 after:bg-white peer-checked:after:bg-white"
                    }`}></div>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Report bug */}
          {activeTab === "bugs" && <ReportBugTab user={user} isAdmin={false} />}

          {/* Login sessions */}
          {activeTab === "sessions" && <LoginSessionsTab user={user} isAdmin={false} />}
        </main>
      </div>

      {/* Decline modal */}
      {rejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className={`w-full max-w-md rounded-3xl border shadow-2xl overflow-hidden ${
            isDark ? "border-red-500/30 bg-zinc-950 text-white" : "border-zinc-200 bg-white text-zinc-950"
          }`}>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-2xl border ${
                  isDark ? "bg-red-500/10 text-red-400 border-red-500/20" : "bg-red-50 text-red-600 border-red-200"
                }`}>
                  <XCircle className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold">Decline Interview Request</h3>
                  <p className={`text-xs ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>Candidate: {rejectModal.candidateUser?.firstName || "Candidate"}</p>
                </div>
              </div>

              <div>
                <label className={`block mb-1 text-xs font-bold ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>Reason / Note for Candidate (Optional)</label>
                <textarea
                  rows={3}
                  placeholder="e.g. Schedule conflict. Please feel free to pick another available slot."
                  value={rejectNote}
                  onChange={(e) => setRejectNote(e.target.value)}
                  className={`w-full rounded-xl border p-2.5 text-xs outline-none ${
                    isDark ? "border-white/10 bg-zinc-900 text-white placeholder-zinc-500" : "border-zinc-200 bg-zinc-50 text-zinc-950 placeholder-zinc-400"
                  }`}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setRejectModal(null)}
                  className={`flex-1 py-2.5 rounded-xl border text-xs font-bold ${
                    isDark ? "border-white/10 hover:bg-zinc-900 text-zinc-300" : "border-zinc-200 hover:bg-zinc-100 text-zinc-700"
                  }`}
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleTakeAction(rejectModal.requestId, "rejected", rejectNote)}
                  disabled={actionLoading === rejectModal.requestId}
                  className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs shadow-xs flex items-center justify-center gap-1.5"
                >
                  {actionLoading === rejectModal.requestId ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <X className="h-3.5 w-3.5" />}
                  Confirm Decline
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Deny link request modal */}
      {denyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className={`w-full max-w-md rounded-3xl border shadow-2xl overflow-hidden ${
            isDark ? "border-white/15 bg-zinc-950 text-white" : "border-zinc-200 bg-white text-zinc-950"
          }`}>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-2xl border ${
                  isDark ? "bg-amber-500/10 text-amber-400 border-amber-500/20" : "bg-amber-50 text-amber-700 border-amber-200"
                }`}>
                  <XCircle className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold">Deny Link Renewal Request</h3>
                  <p className={`text-xs ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>Candidate: {denyModal.candidateUser?.firstName || "Candidate"}</p>
                </div>
              </div>

              <div>
                <label className={`block text-xs font-bold mb-1.5 ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>
                  Reason for Denying (Sent to candidate)
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Current schedule is full. Please book a fresh slot tomorrow."
                  value={denyReason}
                  onChange={(e) => setDenyReason(e.target.value)}
                  className={`w-full rounded-2xl border px-3.5 py-2.5 text-xs outline-none ${
                    isDark ? "border-white/10 bg-zinc-900 text-white placeholder-zinc-500 focus:border-white/40" : "border-zinc-200 bg-zinc-50 text-zinc-950 placeholder-zinc-400 focus:border-zinc-950"
                  }`}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setDenyModal(null)}
                  className={`flex-1 py-2.5 rounded-xl border text-xs font-bold ${
                    isDark ? "border-white/10 hover:bg-zinc-900 text-zinc-300" : "border-zinc-200 hover:bg-zinc-100 text-zinc-700"
                  }`}
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleRespondToNewLink(denyModal.requestId, "deny", denyReason)}
                  disabled={actionLoading === denyModal.requestId}
                  className={`flex-1 py-2.5 rounded-xl font-black text-xs shadow-xs flex items-center justify-center gap-1.5 ${
                    isDark ? "bg-white text-black hover:bg-zinc-200" : "bg-zinc-950 text-white hover:bg-zinc-800"
                  }`}
                >
                  {actionLoading === denyModal.requestId ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <X className="h-3.5 w-3.5" />}
                  Confirm Denial
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Submit feedback and skill ratings modal */}
      {feedbackModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
          <div
            className={`w-full max-w-2xl rounded-3xl border shadow-2xl overflow-hidden my-8 ${
              isDark ? "border-white/15 bg-zinc-950 text-white" : "border-zinc-200 bg-white text-zinc-950"
            }`}
          >
            {/* Header */}
            <div className={`p-6 border-b flex items-start justify-between gap-4 ${isDark ? "border-white/10 bg-zinc-900/50" : "border-zinc-200 bg-zinc-50"}`}>
              <div className="space-y-1">
                <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase flex items-center gap-1 w-fit border ${
                  isDark ? "bg-white text-black border-white" : "bg-zinc-950 text-white border-zinc-950"
                }`}>
                  <Award className="h-3 w-3" /> Interview Evaluation &amp; Skill Ratings
                </span>
                <h3 className={`text-lg font-extrabold ${isDark ? "text-white" : "text-zinc-950"}`}>
                  Evaluate {feedbackModal.candidateUser?.firstName || "Candidate"}
                </h3>
                <p className={`text-xs ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
                  Target Role: <strong className={isDark ? "text-zinc-200" : "text-zinc-900"}>{feedbackModal.roleRequirement}</strong> • Room: <strong className={`font-mono ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>{feedbackModal.roomCode}</strong>
                </p>
              </div>
              <button
                onClick={() => setFeedbackModal(null)}
                className={`p-2 rounded-xl border transition-colors ${
                  isDark ? "bg-zinc-900 border-white/10 text-zinc-400 hover:text-white" : "bg-white border-zinc-200 text-zinc-500 hover:text-zinc-950"
                }`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmitFeedback} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto text-xs">
              {/* Overall Score & Recommendation Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className={`space-y-1.5 p-3.5 rounded-2xl border ${innerBg}`}>
                  <label className={`font-bold flex items-center justify-between ${isDark ? "text-zinc-200" : "text-zinc-800"}`}>
                    <span>Overall Performance Rating</span>
                    <span className={`font-black text-sm ${isDark ? "text-white" : "text-zinc-950"}`}>{feedbackOverallRating} / 10 ⭐</span>
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    step="0.5"
                    value={feedbackOverallRating}
                    onChange={(e) => setFeedbackOverallRating(Number(e.target.value))}
                    className={`w-full cursor-pointer ${isDark ? "accent-white" : "accent-zinc-950"}`}
                  />
                  <div className={`flex justify-between text-[9px] font-mono ${isDark ? "text-zinc-500" : "text-zinc-500"}`}>
                    <span>1 (Poor)</span>
                    <span>5 (Average)</span>
                    <span>10 (Outstanding)</span>
                  </div>
                </div>

                <div className={`space-y-1.5 p-3.5 rounded-2xl border ${innerBg}`}>
                  <label className={`font-bold block ${isDark ? "text-zinc-200" : "text-zinc-800"}`}>Hiring Recommendation</label>
                  <select
                    value={feedbackRecommendation}
                    onChange={(e) => setFeedbackRecommendation(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border font-bold text-xs outline-none ${
                      isDark ? "bg-zinc-950 border-white/10 text-white" : "bg-white border-zinc-300 text-zinc-950"
                    }`}
                  >
                    <option value="strong_hire">Strong Hire (Top Tier)</option>
                    <option value="hire">Hire (Meets Requirements)</option>
                    <option value="potential">Potential (Needs More Experience)</option>
                    <option value="needs_work">Needs Work / Not Ready</option>
                  </select>
                  <p className={`text-[10px] ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>Your hiring recommendation for candidate profile matching.</p>
                </div>
              </div>

              {/* ── Skill-by-Skill Evaluation Form (Out of 10) ── */}
              <div className={`space-y-3 p-4 rounded-2xl border ${innerBg}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className={`font-bold flex items-center gap-1.5 text-xs ${isDark ? "text-white" : "text-zinc-950"}`}>
                      <Sparkles className="h-3.5 w-3.5" />
                      Skills Tested &amp; Rating Out of 10 (Used for Company Matching)
                    </h4>
                    <p className={`text-[11px] ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
                      Rate the student on each skill tested during the interview. Companies search and match candidates based on these ratings!
                    </p>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    isDark ? "bg-white/10 text-zinc-200 border-white/15" : "bg-white text-zinc-800 border-zinc-300"
                  }`}>
                    {feedbackSkillRatings.length} Skills
                  </span>
                </div>

                {/* Add Extra Skill Row */}
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newSkillName}
                    onChange={(e) => setNewSkillName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddFeedbackSkill();
                      }
                    }}
                    placeholder="Add extra skill tested (e.g. System Design, SQL, Docker)..."
                    className={`flex-1 px-3 py-2 rounded-xl border text-xs outline-none ${
                      isDark ? "bg-zinc-950 border-white/10 text-white placeholder-zinc-500" : "bg-white border-zinc-300 text-zinc-950 placeholder-zinc-400"
                    }`}
                  />
                  <select
                    value={newSkillRating}
                    onChange={(e) => setNewSkillRating(Number(e.target.value))}
                    className={`w-28 px-2 py-2 rounded-xl border text-xs font-bold outline-none ${
                      isDark ? "bg-zinc-950 border-white/10 text-white" : "bg-white border-zinc-300 text-zinc-950"
                    }`}
                  >
                    {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>{n} / 10</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleAddFeedbackSkill}
                    className={`px-3.5 py-2 rounded-xl font-extrabold text-xs flex items-center gap-1 shadow-xs shrink-0 ${
                      isDark ? "bg-white text-black hover:bg-zinc-200" : "bg-zinc-950 text-white hover:bg-zinc-800"
                    }`}
                  >
                    <Plus className="h-3.5 w-3.5" /> Add
                  </button>
                </div>

                {/* Skill Ratings List */}
                <div className="space-y-2 pt-2">
                  {feedbackSkillRatings.map((item, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isDark ? "bg-zinc-950 border-white/10" : "bg-white border-zinc-200"
                      }`}
                    >
                      <div className="space-y-0.5">
                        <span className={`font-extrabold text-xs ${isDark ? "text-white" : "text-zinc-950"}`}>{item.skill}</span>
                        <input
                          type="text"
                          placeholder="Optional notes (e.g. Good problem decomposition)..."
                          value={item.notes}
                          onChange={(e) => {
                            const val = e.target.value;
                            setFeedbackSkillRatings((prev) =>
                              prev.map((s, i) => (i === idx ? { ...s, notes: val } : s))
                            );
                          }}
                          className={`w-full text-[10px] bg-transparent border-none outline-none ${
                            isDark ? "text-zinc-400 focus:text-white" : "text-zinc-500 focus:text-zinc-950"
                          }`}
                        />
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <div className={`flex items-center gap-1 border px-2 py-1 rounded-lg ${
                          isDark ? "bg-zinc-900 border-white/15" : "bg-zinc-100 border-zinc-300"
                        }`}>
                          <Star className="h-3 w-3 fill-current" />
                          <select
                            value={item.rating}
                            onChange={(e) => handleUpdateSkillRating(idx, e.target.value)}
                            className={`bg-transparent font-extrabold text-xs outline-none cursor-pointer ${
                              isDark ? "text-white" : "text-zinc-950"
                            }`}
                          >
                            {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((r) => (
                              <option key={r} value={r} className={isDark ? "bg-zinc-950 text-white" : "bg-white text-zinc-950"}>
                                {r} / 10
                              </option>
                            ))}
                          </select>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveFeedbackSkill(idx)}
                          className={`p-1 rounded-lg transition-colors ${
                            isDark ? "text-zinc-500 hover:text-red-400 hover:bg-red-500/10" : "text-zinc-400 hover:text-red-600 hover:bg-red-50"
                          }`}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Strengths Textarea */}
              <div className="space-y-1">
                <label className={`font-bold ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>Candidate Key Strengths</label>
                <textarea
                  rows={3}
                  value={feedbackStrengths}
                  onChange={(e) => setFeedbackStrengths(e.target.value)}
                  placeholder="e.g. Clear communication, good understanding of async patterns, wrote clean edge-case tests..."
                  className={`w-full px-3.5 py-2.5 rounded-xl border focus:outline-none ${
                    isDark ? "bg-zinc-900 border-white/10 text-white placeholder-zinc-500" : "bg-zinc-50 border-zinc-300 text-zinc-950 placeholder-zinc-400"
                  }`}
                />
              </div>

              {/* Areas for Improvement Textarea */}
              <div className="space-y-1">
                <label className={`font-bold ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>Areas for Growth / What to Practice</label>
                <textarea
                  rows={3}
                  value={feedbackAreas}
                  onChange={(e) => setFeedbackAreas(e.target.value)}
                  placeholder="e.g. Deepen knowledge of database indexing, practice optimizing time complexity for graph algorithms..."
                  className={`w-full px-3.5 py-2.5 rounded-xl border focus:outline-none ${
                    isDark ? "bg-zinc-900 border-white/10 text-white placeholder-zinc-500" : "bg-zinc-50 border-zinc-300 text-zinc-950 placeholder-zinc-400"
                  }`}
                />
              </div>

              {/* Modal Footer */}
              <div className={`pt-3 border-t flex items-center justify-end gap-2.5 ${isDark ? "border-white/10" : "border-zinc-200"}`}>
                <button
                  type="button"
                  onClick={() => setFeedbackModal(null)}
                  className={`px-4 py-2 rounded-xl border font-bold ${
                    isDark ? "bg-zinc-900 border-white/10 text-zinc-300 hover:text-white" : "bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-100"
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingFeedback}
                  className={`px-5 py-2 rounded-xl font-extrabold transition-all flex items-center gap-1.5 shadow-xs ${
                    isDark ? "bg-white text-black hover:bg-zinc-200" : "bg-zinc-950 text-white hover:bg-zinc-800"
                  }`}
                >
                  {submittingFeedback ? <Loader2 className="h-4 w-4 animate-spin" /> : <Award className="h-4 w-4" />}
                  {submittingFeedback ? "Submitting..." : "Submit Feedback & Complete"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View submitted feedback modal */}
      {viewFeedbackModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
          <div
            className={`w-full max-w-xl rounded-3xl border shadow-2xl overflow-hidden my-8 ${
              isDark ? "border-white/15 bg-zinc-950 text-white" : "border-zinc-200 bg-white text-zinc-950"
            }`}
          >
            <div className={`p-6 border-b flex items-start justify-between gap-4 ${isDark ? "border-white/10 bg-zinc-900/50" : "border-zinc-200 bg-zinc-50"}`}>
              <div>
                <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase border ${
                  isDark ? "bg-white/10 text-zinc-200 border-white/15" : "bg-zinc-200 text-zinc-800 border-zinc-300"
                }`}>
                  Verified Interview Evaluation
                </span>
                <h3 className={`text-lg font-extrabold mt-1 ${isDark ? "text-white" : "text-zinc-950"}`}>
                  Evaluation for {viewFeedbackModal.candidateUser?.firstName || "Candidate"}
                </h3>
                <p className={`text-xs ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
                  Role: <strong className={isDark ? "text-zinc-200" : "text-zinc-900"}>{viewFeedbackModal.interviewRequest?.roleRequirement}</strong>
                </p>
              </div>
              <button
                onClick={() => setViewFeedbackModal(null)}
                className={`p-2 rounded-xl border ${
                  isDark ? "bg-zinc-900 border-white/10 text-zinc-400 hover:text-white" : "bg-white border-zinc-200 text-zinc-500 hover:text-zinc-950"
                }`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto text-xs">
              {/* Overall Score Badge */}
              <div className={`p-4 rounded-2xl border flex items-center justify-between ${innerBg}`}>
                <div>
                  <span className={`text-[10px] uppercase font-bold ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>Overall Score</span>
                  <p className={`text-2xl font-black ${isDark ? "text-white" : "text-zinc-950"}`}>{viewFeedbackModal.overallRating} / 10 ⭐</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${
                  isDark ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-300" : "bg-emerald-50 border-emerald-200 text-emerald-700"
                }`}>
                  {viewFeedbackModal.recommendation?.replace("_", " ")}
                </span>
              </div>

              {/* Skills Evaluated */}
              <div className="space-y-2">
                <span className={`text-[10px] uppercase font-bold ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>Skills Evaluated (Out of 10):</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {Array.isArray(viewFeedbackModal.skillRatings) && viewFeedbackModal.skillRatings.map((sr, idx) => (
                    <div key={idx} className={`p-3 rounded-xl border flex items-center justify-between ${innerBg}`}>
                      <span className={`font-bold ${isDark ? "text-zinc-100" : "text-zinc-900"}`}>{sr.skill}</span>
                      <span className={`px-2 py-0.5 rounded-lg font-black text-xs border flex items-center gap-1 ${
                        isDark ? "bg-zinc-950 text-white border-white/15" : "bg-white text-zinc-950 border-zinc-300"
                      }`}>
                        <Star className="h-3 w-3 fill-current" /> {sr.rating}/10
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Strengths */}
              {viewFeedbackModal.strengths && (
                <div className={`p-3.5 rounded-xl border space-y-1 ${innerBg}`}>
                  <span className={`text-[10px] uppercase font-bold ${isDark ? "text-emerald-400" : "text-emerald-700"}`}>Candidate Strengths:</span>
                  <p className={`leading-relaxed ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>{viewFeedbackModal.strengths}</p>
                </div>
              )}

              {/* Areas for Improvement */}
              {viewFeedbackModal.areasForImprovement && (
                <div className={`p-3.5 rounded-xl border space-y-1 ${innerBg}`}>
                  <span className={`text-[10px] uppercase font-bold ${isDark ? "text-amber-400" : "text-amber-700"}`}>Areas for Growth:</span>
                  <p className={`leading-relaxed ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>{viewFeedbackModal.areasForImprovement}</p>
                </div>
              )}
            </div>

            <div className={`p-5 border-t flex justify-end ${isDark ? "border-white/10 bg-zinc-900/50" : "border-zinc-200 bg-zinc-50"}`}>
              <button
                onClick={() => setViewFeedbackModal(null)}
                className={`px-5 py-2 rounded-xl font-bold text-xs transition-all shadow-xs ${
                  isDark ? "bg-white text-black hover:bg-zinc-200" : "bg-zinc-950 text-white hover:bg-zinc-800"
                }`}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </ProtectedRoute>
  );
}
