"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  MessageSquare,
  X,
  Send,
  Sparkles,
  Bot,
  User,
  ShieldCheck,
  Zap,
  HelpCircle,
  FileText,
  Search,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  ChevronDown,
  ArrowRight,
  ExternalLink,
  Layers,
  Cpu
} from "lucide-react";
import { API_URL } from "@/api";

const BACKEND_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== "undefined" && window.location.hostname === "localhost"
    ? "http://localhost:5000"
    : API_URL || "https://interviewflow-backend-073x.onrender.com");

const QUICK_PROMPTS = [
  { label: "⚡ How do mock interviews work?", query: "How do the 1:1 live mock interviews work on InterviewFlow?" },
  { label: "💰 Pricing & Candidate Plans", query: "What are the pricing plans for candidates and hiring companies?" },
  { label: "💼 How do companies hire?", query: "How do companies hire engineers through InterviewFlow?" },
  { label: "🎫 Submit a Support Complaint", action: "ticket" },
  { label: "🔍 Track a Ticket Status", action: "track" },
];

export default function LandingChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("chat"); // 'chat' | 'ticket' | 'track'
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      content:
        "👋 Hello! Welcome to **InterviewFlow**.\n\nI am your AI Assistant. Ask me anything about our **1:1 Mock Interviews**, **DSA Problem Bank**, **Pricing**, or let me help you resolve an issue or file a support ticket.",
      providerName: "InterviewFlow AI",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);

  // Quick ticket creation state
  const [ticketForm, setTicketForm] = useState({
    customerName: "",
    customerEmail: "",
    subject: "",
    message: "",
    category: "Technical Issue",
  });
  const [ticketSubmitting, setTicketSubmitting] = useState(false);
  const [ticketSuccess, setTicketSuccess] = useState(null);

  // Ticket tracking state
  const [trackTicketId, setTrackTicketId] = useState("");
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackedTicket, setTrackedTicket] = useState(null);
  const [trackError, setTrackError] = useState("");

  const chatEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
      setHasUnread(false);
    }
  }, [messages, isOpen, activeTab]);

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputValue;
    if (!text.trim() || isLoading) return;

    const userMsg = {
      id: "msg-" + Date.now(),
      role: "user",
      content: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsLoading(true);

    try {
      const historyPayload = messages
        .filter((m) => m.id !== "welcome")
        .slice(-6)
        .map((m) => ({
          role: m.role,
          content: m.content,
        }));

      const res = await fetch(`${BACKEND_URL}/complaints/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text.trim(),
          history: historyPayload,
        }),
      });

      const data = await res.json();

      if (data.success && data.data) {
        const aiReply = data.data.reply || "I am here to help you navigate InterviewFlow!";
        const providerName = data.data.providerName || (data.data.provider ? data.data.provider.toUpperCase() : "AI Copilot");

        setMessages((prev) => [
          ...prev,
          {
            id: "ai-" + Date.now(),
            role: "assistant",
            content: aiReply,
            providerName,
            suggestedAction: data.data.suggestedAction,
            fallbackActivated: data.data.fallbackActivated,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
      } else {
        throw new Error(data.message || "Failed to get AI response");
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: "err-" + Date.now(),
          role: "assistant",
          content:
            "I'm here to assist with any InterviewFlow questions! You can practice DSA problems, book mock interviews with verified engineers (₹1,499/session), or post recruiter jobs. If you have an active technical issue, click **Submit a Support Ticket** above.",
          providerName: "InterviewFlow Local Engine",
          suggestedAction: "create_ticket",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!ticketForm.customerName || !ticketForm.customerEmail || !ticketForm.subject || !ticketForm.message) {
      alert("Please fill in all ticket fields.");
      return;
    }

    setTicketSubmitting(true);
    setTicketSuccess(null);

    try {
      const res = await fetch(`${BACKEND_URL}/complaints`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...ticketForm,
          source: "landing_chatbot",
        }),
      });

      const data = await res.json();
      if (data.success && data.data) {
        setTicketSuccess(data.data);
        // Also push a confirmation message into the chat stream
        setMessages((prev) => [
          ...prev,
          {
            id: "tkt-" + Date.now(),
            role: "assistant",
            content: `✅ **Ticket Generated Successfully!**\n\n**Ticket ID**: \`${data.data.ticketId}\`\n**Priority**: ${data.data.priority}\n**Status**: ${data.data.status}\n\n**AI Resolution Suggestion**:\n${data.data.aiSuggestedReply || "Our engineering team has received your ticket and is actively inspecting the logs."}`,
            providerName: data.data.aiProviderUsed || "AI Orchestrator",
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
      } else {
        alert(data.message || "Failed to create support ticket.");
      }
    } catch (err) {
      alert("Network error creating ticket: " + err.message);
    } finally {
      setTicketSubmitting(false);
    }
  };

  const handleTrackTicket = async (e) => {
    e.preventDefault();
    if (!trackTicketId.trim()) return;

    setTrackingLoading(true);
    setTrackError("");
    setTrackedTicket(null);

    try {
      const cleanId = trackTicketId.trim();
      const res = await fetch(`${BACKEND_URL}/complaints/${encodeURIComponent(cleanId)}`);
      const data = await res.json();

      if (data.success && data.data) {
        setTrackedTicket(data.data);
      } else {
        setTrackError(data.message || "No ticket found matching ID #" + cleanId);
      }
    } catch (err) {
      setTrackError("Error fetching ticket: " + err.message);
    } finally {
      setTrackingLoading(false);
    }
  };

  const resetChat = () => {
    setMessages([
      {
        id: "welcome-reset",
        role: "assistant",
        content:
          "✨ Conversation refreshed! How can I assist you with InterviewFlow today?",
        providerName: "InterviewFlow AI",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  };

  return (
    <>
      {/* FLOATING LAUNCHER BUTTON */}
      <div className="fixed bottom-6 right-6 z-50">
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            aria-label="Open AI Assistant & Support Chatbot"
            className="group relative flex items-center gap-3 px-4 py-3.5 rounded-full bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 text-white font-bold text-sm shadow-2xl shadow-cyan-500/30 hover:shadow-cyan-500/50 hover:scale-105 active:scale-95 transition-all duration-300 border border-white/20"
          >
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-300 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-200"></span>
            </span>

            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-cyan-200 group-hover:rotate-12 transition-transform" />
              <span>AI Copilot & Support</span>
            </div>

            {hasUnread && (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-black text-white shadow-md">
                1
              </span>
            )}
          </button>
        )}
      </div>

      {/* CHATBOT MODAL DRAWER */}
      {isOpen && (
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-[94vw] sm:w-[420px] h-[610px] max-h-[88vh] flex flex-col rounded-3xl bg-slate-900/95 border border-cyan-500/30 backdrop-blur-2xl shadow-2xl shadow-black/80 overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-300">
          
          {/* HEADER */}
          <div className="px-5 py-3.5 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-md">
                  <Bot className="h-5 w-5" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-slate-900"></span>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-extrabold text-white text-sm">InterviewFlow Copilot</h3>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-semibold">
                    AI Online
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">Multi-tier failover • 24/7 Support</p>
              </div>
            </div>

            <div className="flex items-center gap-1 text-slate-400">
              <button
                onClick={resetChat}
                title="Restart Chat"
                className="p-1.5 rounded-lg hover:text-white hover:bg-white/5 transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Minimize"
                className="p-1.5 rounded-lg hover:text-white hover:bg-white/5 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* NAVIGATION TABS */}
          <div className="flex items-center border-b border-white/5 bg-slate-950/60 px-3 py-1.5 text-xs font-semibold">
            <button
              onClick={() => setActiveTab("chat")}
              className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                activeTab === "chat"
                  ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>AI Chat</span>
            </button>
            <button
              onClick={() => setActiveTab("ticket")}
              className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                activeTab === "ticket"
                  ? "bg-purple-500/20 text-purple-300 border border-purple-500/30 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>File Complaint</span>
            </button>
            <button
              onClick={() => setActiveTab("track")}
              className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                activeTab === "track"
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Search className="h-3.5 w-3.5" />
              <span>Track Ticket</span>
            </button>
          </div>

          {/* TAB 1: AI CHAT */}
          {activeTab === "chat" && (
            <>
              {/* MESSAGES CONTAINER */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs scrollbar-thin scrollbar-thumb-slate-700">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex gap-2.5 ${
                      msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    {msg.role !== "user" && (
                      <div className="h-6 w-6 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-300 shrink-0 mt-0.5">
                        <Bot className="h-3.5 w-3.5" />
                      </div>
                    )}

                    <div
                      className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 space-y-1.5 leading-relaxed shadow-sm ${
                        msg.role === "user"
                          ? "bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-tr-sm"
                          : "bg-slate-800/90 border border-white/10 text-slate-200 rounded-tl-sm"
                      }`}
                    >
                      <div className="whitespace-pre-wrap font-sans">
                        {msg.content}
                      </div>

                      {/* AI Action Suggestions */}
                      {msg.suggestedAction === "create_ticket" && (
                        <div className="pt-2 border-t border-white/10 mt-2">
                          <button
                            onClick={() => setActiveTab("ticket")}
                            className="px-3 py-1.5 rounded-lg bg-purple-500/20 border border-purple-500/40 text-purple-200 hover:bg-purple-500/30 font-bold text-[11px] flex items-center gap-1.5 transition-colors"
                          >
                            <FileText className="h-3 w-3" />
                            <span>Submit Official Support Ticket</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>
                      )}

                      {msg.suggestedAction === "view_pricing" && (
                        <div className="pt-2 border-t border-white/10 mt-2 flex gap-2">
                          <Link
                            href="/dashboard/candidate"
                            className="px-2.5 py-1 rounded bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/30 font-semibold text-[11px]"
                          >
                            Candidate Portal
                          </Link>
                          <Link
                            href="/dashboard/admin"
                            className="px-2.5 py-1 rounded bg-purple-500/20 border border-purple-500/30 text-purple-300 hover:bg-purple-500/30 font-semibold text-[11px]"
                          >
                            Recruiter Portal
                          </Link>
                        </div>
                      )}

                      {/* Footer meta info */}
                      <div className="flex items-center justify-between text-[10px] text-slate-400/80 pt-0.5">
                        <span>{msg.timestamp}</span>
                        {msg.providerName && (
                          <span className="flex items-center gap-1 text-[9px] text-cyan-400/90 font-mono">
                            <Cpu className="h-2.5 w-2.5" />
                            {msg.providerName}
                          </span>
                        )}
                      </div>
                    </div>

                    {msg.role === "user" && (
                      <div className="h-6 w-6 rounded-lg bg-slate-700 flex items-center justify-center text-slate-300 shrink-0 mt-0.5">
                        <User className="h-3.5 w-3.5" />
                      </div>
                    )}
                  </div>
                ))}

                {isLoading && (
                  <div className="flex gap-2.5 items-center text-slate-400 text-xs">
                    <div className="h-6 w-6 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-300 shrink-0">
                      <Bot className="h-3.5 w-3.5 animate-spin" />
                    </div>
                    <div className="bg-slate-800/80 border border-white/10 rounded-2xl px-3 py-2 flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse"></span>
                      <span className="text-[11px]">InterviewFlow AI is thinking...</span>
                    </div>
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              {/* QUICK PROMPT CHIPS */}
              <div className="px-3 py-2 border-t border-white/5 bg-slate-950/40 flex items-center gap-1.5 overflow-x-auto scrollbar-none text-[11px]">
                {QUICK_PROMPTS.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      if (p.action === "ticket") setActiveTab("ticket");
                      else if (p.action === "track") setActiveTab("track");
                      else handleSendMessage(p.query);
                    }}
                    className="shrink-0 px-2.5 py-1 rounded-full bg-white/5 hover:bg-cyan-500/15 border border-white/10 hover:border-cyan-500/30 text-slate-300 hover:text-cyan-300 transition-all font-medium"
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {/* INPUT BAR */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="p-3 bg-slate-900 border-t border-white/10 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Ask a question or describe an issue..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-400 transition-colors"
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isLoading}
                  aria-label="Send Message"
                  className="p-2.5 rounded-xl bg-cyan-500 text-black hover:bg-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed font-bold transition-all shadow-md shadow-cyan-500/20"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </>
          )}

          {/* TAB 2: FILE SUPPORT TICKET */}
          {activeTab === "ticket" && (
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs scrollbar-thin">
              {ticketSuccess ? (
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-slate-200 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                    <CheckCircle2 className="h-5 w-5" />
                    <span>Support Ticket Created!</span>
                  </div>

                  <div className="space-y-1.5 bg-slate-950/60 p-3 rounded-xl border border-white/5 font-mono text-xs">
                    <div><span className="text-slate-400">Ticket ID:</span> <strong className="text-cyan-400">#{ticketSuccess.ticketId}</strong></div>
                    <div><span className="text-slate-400">Priority:</span> <strong className="text-amber-400">{ticketSuccess.priority}</strong></div>
                    <div><span className="text-slate-400">Sentiment:</span> <span className="text-slate-300">{ticketSuccess.sentiment}</span></div>
                    <div><span className="text-slate-400">Triage AI:</span> <span className="text-emerald-400">{ticketSuccess.aiProviderUsed || "Active AI"}</span></div>
                  </div>

                  {ticketSuccess.aiSuggestedReply && (
                    <div className="bg-slate-900 p-3 rounded-xl border border-white/10 space-y-1">
                      <div className="text-[11px] font-bold text-cyan-300 flex items-center gap-1">
                        <Sparkles className="h-3 w-3" />
                        <span>Instant AI Guidance:</span>
                      </div>
                      <p className="text-slate-300 text-xs leading-relaxed">{ticketSuccess.aiSuggestedReply}</p>
                    </div>
                  )}

                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => {
                        setTicketSuccess(null);
                        setTicketForm({
                          customerName: "",
                          customerEmail: "",
                          subject: "",
                          message: "",
                          category: "Technical Issue",
                        });
                      }}
                      className="flex-1 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 font-semibold text-xs border border-white/10"
                    >
                      File Another
                    </button>
                    <button
                      onClick={() => setActiveTab("chat")}
                      className="flex-1 py-2 rounded-xl bg-cyan-500 text-black hover:bg-cyan-400 font-bold text-xs"
                    >
                      Return to Chat
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleCreateTicket} className="space-y-3">
                  <div className="space-y-1">
                    <span className="font-extrabold text-white text-xs">Submit Issue / Complaint Ticket</span>
                    <p className="text-[11px] text-slate-400">
                      Our multi-tier AI automatically assesses priority and generates an immediate resolution suggestion.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400">Your Name *</label>
                      <input
                        type="text"
                        required
                        value={ticketForm.customerName}
                        onChange={(e) => setTicketForm({ ...ticketForm, customerName: e.target.value })}
                        placeholder="John Doe"
                        className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white placeholder-slate-600 text-xs focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400">Email Address *</label>
                      <input
                        type="email"
                        required
                        value={ticketForm.customerEmail}
                        onChange={(e) => setTicketForm({ ...ticketForm, customerEmail: e.target.value })}
                        placeholder="john@example.com"
                        className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white placeholder-slate-600 text-xs focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400">Category</label>
                    <select
                      value={ticketForm.category}
                      onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white text-xs focus:outline-none focus:border-cyan-400"
                    >
                      <option value="Technical Issue">Technical Issue (Compiler, WebRTC, Audio/Video)</option>
                      <option value="Payment Issue">Payment Issue (Billing, Refund, Invoicing)</option>
                      <option value="Account Issue">Account Issue (Login, OTP, Profile)</option>
                      <option value="Interview Issue">Interview Issue (Slot, Time, No-show)</option>
                      <option value="Bug Report">Bug Report</option>
                      <option value="Feature Request">Feature Request</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400">Subject *</label>
                    <input
                      type="text"
                      required
                      value={ticketForm.subject}
                      onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                      placeholder="e.g., Code compiler timed out on live round"
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white placeholder-slate-600 text-xs focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400">Describe the Issue in Detail *</label>
                    <textarea
                      required
                      rows={3}
                      value={ticketForm.message}
                      onChange={(e) => setTicketForm({ ...ticketForm, message: e.target.value })}
                      placeholder="What happened? What error message did you observe?"
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white placeholder-slate-600 text-xs focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={ticketSubmitting}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold text-xs hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20"
                  >
                    {ticketSubmitting ? (
                      <>
                        <span className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                        <span>AI Analyzing & Creating Ticket...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="h-4 w-4" />
                        <span>Submit Ticket to Support</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* TAB 3: TRACK TICKET STATUS */}
          {activeTab === "track" && (
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
              <div className="space-y-1">
                <span className="font-extrabold text-white text-xs">Check Ticket Status</span>
                <p className="text-[11px] text-slate-400">Enter your Ticket ID (e.g. TKT-984210) to view live progress.</p>
              </div>

              <form onSubmit={handleTrackTicket} className="flex gap-2">
                <input
                  type="text"
                  required
                  value={trackTicketId}
                  onChange={(e) => setTrackTicketId(e.target.value)}
                  placeholder="e.g. TKT-123456"
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white placeholder-slate-600 text-xs font-mono uppercase focus:outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  disabled={trackingLoading}
                  className="px-4 py-2 rounded-xl bg-amber-500 text-black font-bold text-xs hover:bg-amber-400 disabled:opacity-50 transition-all flex items-center gap-1.5"
                >
                  {trackingLoading ? <span className="animate-spin">⌛</span> : <Search className="h-3.5 w-3.5" />}
                  <span>Search</span>
                </button>
              </form>

              {trackError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{trackError}</span>
                </div>
              )}

              {trackedTicket && (
                <div className="p-4 rounded-2xl bg-slate-950/70 border border-white/10 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-cyan-400 text-sm">#{trackedTicket.ticketId}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${
                      trackedTicket.status === "RESOLVED"
                        ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                        : trackedTicket.status === "IN_PROGRESS"
                        ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
                        : "bg-blue-500/20 text-blue-400 border-blue-500/30"
                    }`}>
                      {trackedTicket.status}
                    </span>
                  </div>

                  <div className="text-white font-semibold">{trackedTicket.subject}</div>
                  <div className="text-slate-400 text-[11px]">{trackedTicket.message}</div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5 text-[11px]">
                    <div><span className="text-slate-500">Category:</span> <span className="text-slate-300 font-medium">{trackedTicket.category}</span></div>
                    <div><span className="text-slate-500">Priority:</span> <span className="text-amber-400 font-bold">{trackedTicket.priority}</span></div>
                  </div>

                  {trackedTicket.aiSuggestedReply && (
                    <div className="p-2.5 rounded-xl bg-slate-900 border border-white/5 space-y-1">
                      <div className="text-[10px] font-bold text-cyan-400 flex items-center gap-1">
                        <Sparkles className="h-3 w-3" />
                        <span>AI Status / Recommended Action:</span>
                      </div>
                      <p className="text-slate-300 text-[11px] leading-relaxed">{trackedTicket.aiSuggestedReply}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* FOOTER BADGE */}
          <div className="px-4 py-2 bg-slate-950 border-t border-white/5 flex items-center justify-between text-[10px] text-slate-500">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3 w-3 text-cyan-400" />
              <span>InterviewFlow AI Resolver</span>
            </span>
            <span>Gemini • Groq • Mistral • SambaNova • OpenRouter</span>
          </div>

        </div>
      )}
    </>
  );
}
