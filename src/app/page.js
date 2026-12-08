"use client";

import { useState } from "react";
import Link from "next/link";
import Header from "@/components/Header/page";
import Footer from "@/components/Footer/page";
import LandingChatbot from "@/components/LandingChatbot/page";
import { useTheme } from "@/custom_hook/UseTheme";
import {
  Sparkles,
  ArrowRight,
  Video as VideoIcon,
  ShieldCheck,
  Code2,
  Play,
  Users,
  CheckCircle2,
  Zap,
  Terminal,
  Award,
  Clock,
  BookOpen,
  Star,
  Building2,
  Briefcase,
  ChevronRight,
  Check,
  Send,
  Mail,
  RefreshCw,
  Layers,
  TrendingUp,
  Cpu,
  Target,
  HelpCircle,
  ExternalLink,
  SlidersHorizontal,
  Eye,
  Quote,
  BadgeCheck,
  Flame,
  Binary
} from "lucide-react";

// Rupee currency icon component
export const RupeeIcon = ({ className = "h-3.5 w-3.5" }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M6 3h12" />
    <path d="M6 8h12" />
    <path d="m6 13 8.5 8" />
    <path d="M6 13h3a4 4 0 0 0 0-8" />
  </svg>
);

// Key metric counters
export const KEY_METRICS = [
  { value: "10,000+", label: "1:1 Mock Interviews Completed", icon: VideoIcon, accent: "text-cyan-400" },
  { value: "4,500+", label: "Verified Senior Engineers", icon: ShieldCheck, accent: "text-teal-400" },
  { value: "120+", label: "Direct Hiring Tech Companies", icon: Building2, accent: "text-purple-400" },
  { value: "88%", label: "Direct Placement Rate (≥70%)", icon: Target, accent: "text-emerald-400" },
];

// 4-step end-to-end workflow
export const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "1:1 Live Mock Interview",
    desc: "Book sessions with verified senior engineers from Google, Amazon, and top startups. Solve real problems on a live Monaco code editor with multi-language execution.",
    icon: VideoIcon,
    tag: "Candidate & Interviewer",
    color: "from-cyan-500 to-blue-500",
  },
  {
    step: "02",
    title: "Granular 1–10 Skill Ratings",
    desc: "After the session, the interviewer grades your specific technical skills out of 10 across DSA, System Design, and Code Cleanliness with structured written feedback.",
    icon: Award,
    tag: "Verified Evaluation",
    color: "from-amber-500 to-orange-500",
  },
  {
    step: "03",
    title: "Company Sets Skill Weights",
    desc: "Hiring companies post open technical roles with custom target ratings for each required skill and choose their minimum match percentage threshold.",
    icon: SlidersHorizontal,
    tag: "Recruiter Portal",
    color: "from-purple-500 to-indigo-500",
  },
  {
    step: "04",
    title: "Direct Recruiter Outreach",
    desc: "Zero manual applications or resume spam. Companies directly email qualifying candidates, who respond and schedule final rounds inside their portal inbox.",
    icon: Mail,
    tag: "Direct Hiring",
    color: "from-emerald-500 to-teal-500",
  },
];

// Multi-role platform portals
export const ROLE_PORTALS = [
  {
    role: "Candidate",
    title: "Engineering Candidates",
    tagline: "Practice, Get Verified & Get Hired Directly",
    bullets: [
      "1:1 mock interviews with live video & Monaco editor",
      "Curated 1,000+ DSA problem bank with testcase runner",
      "Verified skill scorecard with ratings out of 10",
      "Direct company connections inbox without resume spam",
    ],
    cta: "Candidate Portal",
    link: "/dashboard/candidate",
    color: "from-cyan-500/20 to-blue-500/10",
    border: "border-cyan-500/30",
    btnColor: "bg-gradient-to-r from-cyan-400 to-teal-400 hover:brightness-110 text-slate-950 font-bold",
  },
  {
    role: "Interviewer",
    title: "Verified Interviewers",
    tagline: "Mentor Talent, Grade Skills & Earn in Rupees",
    bullets: [
      "Set custom availability slots and schedule windows",
      "Instant room generation with automated email alerts",
      "Structured evaluation form with 1–10 skill scoring",
      "Transparent session compensation in Indian Rupees (₹)",
    ],
    cta: "Interviewer Portal",
    link: "/dashboard/interviewer",
    color: "from-amber-500/20 to-orange-500/10",
    border: "border-amber-500/30",
    btnColor: "bg-gradient-to-r from-amber-400 to-orange-400 hover:brightness-110 text-slate-950 font-bold",
  },
  {
    role: "Company",
    title: "Hiring Companies",
    tagline: "Skip Resume Spam — Connect with Verified Talent",
    bullets: [
      "Post jobs with custom skill markings (1 to 10)",
      "Decide qualifying match percentage threshold (e.g. 70%+)",
      "Instant list of pre-vetted candidates meeting criteria",
      "One-click direct email invitation to candidates",
    ],
    cta: "Company Portal",
    link: "/dashboard/admin",
    color: "from-purple-500/20 to-indigo-500/10",
    border: "border-purple-500/30",
    btnColor: "bg-gradient-to-r from-purple-500 to-indigo-500 hover:brightness-110 text-white font-bold",
  },
];

// Marquee company partners
const COMPANIES = [
  { name: "Google", symbol: "G" },
  { name: "Meta", symbol: "M" },
  { name: "Amazon", symbol: "A" },
  { name: "Flipkart", symbol: "F" },
  { name: "Paytm", symbol: "P" },
  { name: "PhonePe", symbol: "PP" },
  { name: "Swiggy", symbol: "S" },
  { name: "Zomato", symbol: "Z" },
  { name: "Meesho", symbol: "M" },
  { name: "Razorpay", symbol: "R" },
];

// 6 Core Features for Bento Grid
const FEATURES = [
  {
    icon: VideoIcon,
    title: "Live 1:1 Interviews",
    description: "High-definition WebRTC video sessions with sub-50ms latency, built-in recording, whiteboard, and collaborative workspace.",
    badge: "Real-Time WebRTC",
    gradient: "from-cyan-500/10 via-transparent to-transparent",
    accent: "text-cyan-400",
  },
  {
    icon: Terminal,
    title: "Monaco Code Editor",
    description: "Full-featured VS Code engine with syntax highlighting, IntelliSense autocomplete, custom themes, and Judge0 multi-language compiler.",
    badge: "Judge0 Engine",
    gradient: "from-blue-500/10 via-transparent to-transparent",
    accent: "text-blue-400",
  },
  {
    icon: BookOpen,
    title: "1,000+ DSA Problems",
    description: "Comprehensive bank categorized by patterns: Graphs, Dynamic Programming, Trees, System Design, with test cases and complexity analysis.",
    badge: "Curated Library",
    gradient: "from-amber-500/10 via-transparent to-transparent",
    accent: "text-amber-400",
  },
  {
    icon: Award,
    title: "Verified Skill Scorecard",
    description: "Objective 1-10 granular rating matrix across discrete competencies verified by experienced FAANG and unicorn engineering mentors.",
    badge: "1–10 Rubric",
    gradient: "from-purple-500/10 via-transparent to-transparent",
    accent: "text-purple-400",
  },
  {
    icon: Briefcase,
    title: "Direct Company Hiring",
    description: "Skip resume black holes. Recruiters set exact skill weights and reach out directly to candidates meeting 70%+ match scores.",
    badge: "Zero Resume Spam",
    gradient: "from-emerald-500/10 via-transparent to-transparent",
    accent: "text-emerald-400",
  },
  {
    icon: Sparkles,
    title: "AI Interview Practice",
    description: "24/7 autonomous AI simulated interviewer with voice recognition, dynamic coding challenges, and instant diagnostics feedback.",
    badge: "24/7 Available",
    gradient: "from-pink-500/10 via-transparent to-transparent",
    accent: "text-pink-400",
  },
];

// Testimonials data
const TESTIMONIALS = [
  {
    name: "Rahul Sharma",
    role: "Senior SDE-1",
    company: "PhonePe",
    initials: "RS",
    gradient: "from-cyan-500 to-blue-600",
    stars: 5,
    text: "The 1:1 mock interview gave me unvarnished, actionable feedback on my concurrency and distributed caching knowledge. Two weeks later, PhonePe reached out directly through the portal because of my 9/10 score.",
  },
  {
    name: "Priya Nair",
    role: "Frontend Engineer",
    company: "Swiggy",
    initials: "PN",
    gradient: "from-purple-500 to-pink-600",
    stars: 5,
    text: "No other platform evaluates you on actual coding nuances with a calibrated 1-10 rubric. The direct recruiter outreach bypassed resume screening entirely and I closed my dream role in 10 days.",
  },
  {
    name: "Ankit Verma",
    role: "Lead Interviewer",
    company: "Razorpay",
    initials: "AV",
    gradient: "from-amber-500 to-orange-600",
    stars: 5,
    text: "Mentoring candidates while earning transparent compensation in Rupees has been fantastic. The integrated Monaco editor and structured evaluation form make conducting high-signal interviews effortless.",
  },
];

export default function HomePage() {
  const { isDark } = useTheme();

  // Theme-aware utility classes
  const cardBg = isDark
    ? "bg-[#080E18] border-white/[0.08] text-white shadow-xl hover:border-cyan-500/30"
    : "bg-white border-slate-200 text-slate-900 shadow-lg hover:border-cyan-500/40";
  const innerBg = isDark
    ? "bg-[#0B151E] border-white/[0.06]"
    : "bg-slate-50 border-slate-200/80";
  const subtleText = isDark ? "text-slate-400" : "text-slate-600";
  const highlightText = isDark ? "text-slate-200" : "text-slate-800";

  return (
    <div className={`min-h-screen flex flex-col ${isDark ? "bg-[#04080F] text-slate-100" : "bg-slate-50 text-slate-900"}`}>
      <Header />

      {/* Main Content Area */}
      <main className="flex-1 pt-24 pb-20 space-y-24 sm:space-y-32 overflow-hidden">

        {/* ─────────────────────────────────────────────────────────────
           1. HERO SECTION
           ───────────────────────────────────────────────────────────── */}
        <section className="relative px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pt-6 sm:pt-12">
          {/* Blurred Gradient Background Glow Orbs */}
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[720px] h-[720px] bg-gradient-to-tr from-cyan-500/15 via-teal-500/10 to-purple-600/15 rounded-full blur-3xl pointer-events-none -z-10" />
          <div className="absolute top-1/3 -left-32 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -z-10" />
          <div className="absolute top-1/2 -right-32 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

          <div className="text-center space-y-8 max-w-4xl mx-auto">
            {/* Animated Social Trust Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 text-xs sm:text-sm font-extrabold tracking-wide shadow-sm animate-fade-in-up">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400"></span>
              </span>
              <span>🚀 Trusted by 10,000+ Engineers Across India</span>
            </div>

            {/* Large Hero Headline */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.08]">
              The Complete Technical <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-purple-400 bg-clip-text text-transparent">
                Interview Platform
              </span>
            </h1>

            {/* Hero Subheadline */}
            <p className={`text-base sm:text-xl max-w-2xl mx-auto leading-relaxed font-medium ${subtleText}`}>
              Book live 1-to-1 mock interviews with verified senior engineers, receive verified ratings out of 10 across technical skills, and let companies directly connect with you based on your verified performance.
            </p>

            {/* 3 CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link
                href="/dashboard/candidate"
                className="px-7 py-4 rounded-2xl bg-gradient-to-r from-cyan-400 to-teal-400 text-slate-950 font-black text-sm hover:brightness-110 transition-all flex items-center gap-2 shadow-xl shadow-cyan-500/20 hover:scale-[1.02]"
              >
                <VideoIcon className="h-4 w-4" /> Start Mock Interview
              </Link>

              <Link
                href="/dashboard/admin"
                className="px-7 py-4 rounded-2xl bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-extrabold text-sm hover:brightness-110 transition-all flex items-center gap-2 shadow-xl shadow-purple-500/20 hover:scale-[1.02]"
              >
                <Building2 className="h-4 w-4" /> Hire Pre-Vetted Talent
              </Link>

              <Link
                href="/compiler"
                className={`px-6 py-4 rounded-2xl border text-sm font-bold transition-all flex items-center gap-2 hover:scale-[1.02] ${
                  isDark
                    ? "border-white/10 bg-white/5 hover:bg-white/10 text-slate-200"
                    : "border-slate-300 bg-white hover:bg-slate-100 text-slate-800 shadow-sm"
                }`}
              >
                <Terminal className="h-4 w-4 text-cyan-400" /> Open Code Runner
              </Link>
            </div>

            {/* 4 Trust Stat Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 max-w-3xl mx-auto">
              {[
                { value: "10,000+", label: "Interviews", color: "text-cyan-400" },
                { value: "4,500+", label: "Engineers", color: "text-teal-400" },
                { value: "120+", label: "Companies", color: "text-purple-400" },
                { value: "88%", label: "Success Rate", color: "text-emerald-400" },
              ].map((pill, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-2xl border text-center transition-all ${
                    isDark ? "bg-[#080E18]/80 border-white/[0.06]" : "bg-white border-slate-200/80 shadow-sm"
                  }`}
                >
                  <p className={`text-lg sm:text-xl font-black ${pill.color}`}>{pill.value}</p>
                  <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">{pill.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Hero Product Preview Card */}
          <div className="mt-14 max-w-5xl mx-auto rounded-3xl border border-cyan-500/30 p-2 sm:p-4 bg-gradient-to-b from-cyan-500/10 via-purple-500/5 to-transparent backdrop-blur-xl shadow-2xl">
            <div className={`rounded-2xl border overflow-hidden ${cardBg} p-5 sm:p-8 space-y-6`}>
              {/* Product Card Toolbar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
                <div className="flex items-center gap-3.5">
                  <div className="h-11 w-11 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-300 font-bold shadow-inner">
                    <VideoIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm sm:text-base flex items-center gap-2">
                      Full-Stack Technical Mock Session • Room: <span className="font-mono text-cyan-400">IF-9281-LIVE</span>
                    </h3>
                    <p className={`text-xs ${subtleText}`}>
                      Interviewer: Senior SDE at Tech Unicorn • Candidate: Rahul Sharma
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                    Session Completed
                  </span>
                  <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-purple-500/20 text-purple-200 border border-purple-500/30">
                    🎯 88% Company Match
                  </span>
                </div>
              </div>

              {/* Grid: Code Editor Preview (Left) & Skill Scorecard (Right) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Left: Code Editor Preview (7 cols) */}
                <div className={`lg:col-span-7 rounded-xl border p-4 space-y-3 font-mono text-xs ${innerBg}`}>
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-2 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1.5 text-cyan-400 font-bold">
                      <Terminal className="h-3.5 w-3.5" /> Solution.cpp • Judge0 Multi-Language Runner
                    </span>
                    <span className="text-emerald-400 font-bold">All 3 Testcases Passed (2ms)</span>
                  </div>
                  <pre className={`leading-relaxed overflow-x-auto text-[11px] py-1 ${isDark ? "text-slate-300" : "text-slate-800"}`}>
{`// 1:1 Live Coding with Synchronized Execution
vector<int> findMatchingPairs(vector<int>& skills, int targetScore) {
    unordered_map<int, int> lookup;
    for (int i = 0; i < skills.size(); i++) {
        int complement = targetScore - skills[i];
        if (lookup.count(complement)) {
            return {lookup[complement], i};
        }
        lookup[skills[i]] = i;
    }
    return {};
}`}
                  </pre>
                  <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-300 flex items-center justify-between font-mono">
                    <span>Input: [8, 9, 7, 10], Target: 17</span>
                    <span className="font-bold">Output: [1, 0] ✓ Accepted</span>
                  </div>
                </div>

                {/* Right: Verified Skill Scorecard (5 cols) */}
                <div className={`lg:col-span-5 rounded-xl border p-4 space-y-3 ${innerBg}`}>
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
                    <span className="text-xs font-extrabold flex items-center gap-1.5">
                      <Award className="h-4 w-4 text-amber-400" /> Verified Skill Scorecard
                    </span>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-400 text-slate-950">
                      4.8 / 5.0 ⭐
                    </span>
                  </div>

                  {/* Skills ratings list */}
                  <div className="space-y-2.5">
                    {[
                      { skill: "React & Architecture", rating: 9 },
                      { skill: "Data Structures & Algos", rating: 9 },
                      { skill: "System Design & API", rating: 8 },
                      { skill: "Problem Solving Speed", rating: 9 },
                    ].map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs">
                        <span className={`font-medium ${highlightText}`}>{item.skill}</span>
                        <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/30 text-amber-300 font-mono font-bold text-[11px] flex items-center gap-1">
                          <Star className="h-2.5 w-2.5 fill-amber-300 text-amber-300" />
                          {item.rating}/10
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Direct hiring match status */}
                  <div className="p-3 rounded-xl bg-purple-500/15 border border-purple-500/30 text-xs text-purple-200 space-y-1">
                    <div className="flex items-center justify-between font-bold">
                      <span className="flex items-center gap-1 text-purple-300">
                        <Sparkles className="h-3.5 w-3.5" /> High Match (88% ≥ 70%)
                      </span>
                      <span className="text-[10px] uppercase font-black text-emerald-400">Direct Invite Sent</span>
                    </div>
                    <p className={`text-[10.5px] leading-snug ${isDark ? "text-slate-300" : "text-slate-700"}`}>
                      PhonePe directly connected with Rahul for Senior SDE Role with ₹24 - ₹32 LPA package.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─────────────────────────────────────────────────────────────
           2. SOCIAL PROOF / MARQUEE SECTION
           ───────────────────────────────────────────────────────────── */}
        <section className="relative px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center space-y-2 mb-8">
            <p className="text-xs font-black tracking-widest text-slate-400 uppercase">
              Engineers from Top Tech Companies Interview & Hire on InterviewFlow
            </p>
          </div>

          {/* Marquee Wrapper with Side Fade Gradients */}
          <div className="relative overflow-hidden py-4">
            <div className="absolute left-0 top-0 bottom-0 w-24 z-10 pointer-events-none marquee-fade-left" />
            <div className="absolute right-0 top-0 bottom-0 w-24 z-10 pointer-events-none marquee-fade-right" />

            <div className="animate-marquee-right flex gap-4 items-center">
              {[...COMPANIES, ...COMPANIES].map((company, index) => (
                <div
                  key={index}
                  className={`flex items-center gap-3 px-5 py-2.5 rounded-2xl border transition-all shrink-0 ${
                    isDark
                      ? "bg-[#080E18] border-white/[0.08] text-slate-300 hover:border-cyan-500/40 hover:text-white"
                      : "bg-white border-slate-200 text-slate-700 shadow-sm hover:border-cyan-500/40 hover:text-slate-900"
                  }`}
                >
                  <span className="h-6 w-6 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center font-black text-xs">
                    {company.symbol}
                  </span>
                  <span className="font-extrabold text-sm tracking-tight">{company.name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─────────────────────────────────────────────────────────────
           3. HOW IT WORKS (4-STEP PIPELINE)
           ───────────────────────────────────────────────────────────── */}
        <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="if-section-label">
              The Modern Hiring Pipeline
            </span>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight">
              How InterviewFlow Works
            </h2>
            <p className={`text-sm sm:text-base ${subtleText}`}>
              From live mock interview practice to direct job offers — verified by real engineering evaluations without resume spam.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {WORKFLOW_STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className={`p-7 rounded-3xl border flex flex-col justify-between space-y-5 relative overflow-hidden group hover:scale-[1.02] transition-all duration-300 ${cardBg}`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-3xl font-black text-slate-500/70 font-mono">
                        {item.step}
                      </span>
                      <span className={`text-[10px] font-extrabold px-3 py-1 rounded-full border uppercase ${
                        isDark ? "bg-white/5 border-white/10 text-slate-300" : "bg-slate-100 border-slate-200 text-slate-700"
                      }`}>
                        {item.tag}
                      </span>
                    </div>

                    <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-cyan-500/20 to-teal-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-md">
                      <Icon className="h-6 w-6" />
                    </div>

                    <h3 className="text-lg font-black tracking-tight group-hover:text-cyan-400 transition-colors">
                      {item.title}
                    </h3>

                    <p className={`text-xs sm:text-sm leading-relaxed ${subtleText}`}>
                      {item.desc}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/[0.08] flex items-center text-xs font-bold text-cyan-400 gap-1">
                    Explore Step <ChevronRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ─────────────────────────────────────────────────────────────
           4. FEATURES GRID (6-FEATURE BENTO GRID)
           ───────────────────────────────────────────────────────────── */}
        <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="if-section-label">
              Industry-Standard Capabilities
            </span>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight">
              Engineered for Modern Tech Talent
            </h2>
            <p className={`text-sm sm:text-base ${subtleText}`}>
              Everything you need to practice, calibrate, and get discovered by top engineering recruiters.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div
                  key={idx}
                  className={`p-7 rounded-3xl border flex flex-col justify-between space-y-6 relative overflow-hidden group hover:scale-[1.02] transition-all duration-300 ${cardBg}`}
                >
                  {/* Subtle Top Gradient Accent */}
                  <div className={`absolute top-0 left-0 right-0 h-32 bg-gradient-to-b ${feature.gradient} pointer-events-none`} />

                  <div className="space-y-4 relative z-10">
                    <div className="flex items-center justify-between">
                      <div className="h-12 w-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shadow-inner">
                        <Icon className={`h-6 w-6 ${feature.accent}`} />
                      </div>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                        {feature.badge}
                      </span>
                    </div>

                    <h3 className="text-xl font-black tracking-tight group-hover:text-cyan-400 transition-colors">
                      {feature.title}
                    </h3>

                    <p className={`text-sm leading-relaxed ${subtleText}`}>
                      {feature.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/[0.08] flex items-center text-xs font-bold text-cyan-400 gap-1.5 relative z-10">
                    Learn more about {feature.title} <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ─────────────────────────────────────────────────────────────
           5. ROLE PORTALS ACCESS
           ───────────────────────────────────────────────────────────── */}
        <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="if-section-label">
              Role-Based Workspaces
            </span>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight">
              Tailored Portals for Every Stakeholder
            </h2>
            <p className={`text-sm sm:text-base ${subtleText}`}>
              Whether you are an aspiring engineer, verified mentor, or recruiting team, InterviewFlow has a dedicated interface built for you.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ROLE_PORTALS.map((portal, idx) => (
              <div
                key={idx}
                className={`p-8 rounded-3xl border flex flex-col justify-between space-y-8 hover:scale-[1.02] transition-all duration-300 ${cardBg} ${portal.border}`}
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-black uppercase tracking-wider px-3.5 py-1 rounded-full border ${
                      isDark ? "bg-white/5 border-white/10 text-slate-300" : "bg-slate-100 border-slate-200 text-slate-800"
                    }`}>
                      {portal.role}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-2xl font-black tracking-tight">{portal.title}</h3>
                    <p className={`text-xs sm:text-sm mt-1.5 font-medium ${subtleText}`}>{portal.tagline}</p>
                  </div>

                  <ul className="space-y-3 pt-2">
                    {portal.bullets.map((bullet, bIdx) => (
                      <li key={bIdx} className={`text-xs sm:text-sm flex items-start gap-2.5 ${highlightText}`}>
                        <Check className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-white/[0.08]">
                  <Link
                    href={portal.link}
                    className={`w-full py-3.5 rounded-2xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-md ${portal.btnColor}`}
                  >
                    Enter {portal.cta} <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ─────────────────────────────────────────────────────────────
           6. PRICING & LOCALIZATION (INDIAN RUPEES ₹)
           ───────────────────────────────────────────────────────────── */}
        <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="if-section-label">
              Transparent Pricing in Indian Rupees
            </span>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight">
              Simple, Predictable Investment
            </h2>
            <p className={`text-sm sm:text-base ${subtleText}`}>
              All mock sessions, candidate credits, and recruiter plans are strictly denominated in Indian Rupees (₹).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {/* Free Tier */}
            <div className={`p-8 rounded-3xl border flex flex-col justify-between space-y-8 hover:scale-[1.02] transition-all duration-300 ${cardBg}`}>
              <div className="space-y-5">
                <span className="text-xs font-black uppercase text-cyan-400 tracking-wider">Free Starter</span>
                <div className="flex items-baseline gap-1.5">
                  <RupeeIcon className="h-7 w-7 text-cyan-400" />
                  <span className="text-4xl sm:text-5xl font-black">0</span>
                  <span className={`text-xs font-bold ${subtleText}`}>/ forever</span>
                </div>
                <p className={`text-xs sm:text-sm leading-relaxed ${subtleText}`}>
                  Perfect for exploring curated DSA questions and peer problem-solving without payment.
                </p>

                <ul className="space-y-3 pt-3 text-xs sm:text-sm">
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 text-cyan-400" /> 1,000+ Algorithmic Questions</li>
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 text-cyan-400" /> In-Browser Judge0 Code Runner</li>
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 text-cyan-400" /> Submission Tracker &amp; Heatmap</li>
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 text-cyan-400" /> Public Candidate Profile</li>
                </ul>
              </div>

              <Link
                href="/dashboard/candidate"
                className={`w-full py-3.5 rounded-2xl border font-bold text-xs sm:text-sm flex items-center justify-center transition-all ${
                  isDark
                    ? "bg-white/5 border-white/10 hover:bg-white/10 text-white"
                    : "bg-slate-100 border-slate-200 hover:bg-slate-200 text-slate-800"
                }`}
              >
                Start Practicing Free
              </Link>
            </div>

            {/* Pro Mock Tier (Featured) */}
            <div className={`p-8 rounded-3xl border shadow-2xl flex flex-col justify-between space-y-8 relative overflow-hidden ${cardBg} border-cyan-400/60 bg-gradient-to-b from-cyan-500/15 via-transparent to-transparent hover:scale-[1.02] transition-all duration-300 ring-2 ring-cyan-400/20`}>
              <div className="absolute top-5 right-5 px-3 py-1 rounded-full bg-cyan-400 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow-md">
                Most Popular
              </div>

              <div className="space-y-5">
                <span className="text-xs font-black uppercase text-cyan-300 tracking-wider">Verified Mock Interview</span>
                <div className="flex items-baseline gap-1.5">
                  <RupeeIcon className="h-7 w-7 text-cyan-400" />
                  <span className="text-4xl sm:text-5xl font-black">999</span>
                  <span className={`text-xs font-bold ${subtleText}`}>/ 1:1 session</span>
                </div>
                <p className={`text-xs sm:text-sm leading-relaxed ${subtleText}`}>
                  Full 60-minute live session with a verified FAANG or unicorn engineering interviewer.
                </p>

                <ul className="space-y-3 pt-3 text-xs sm:text-sm">
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 text-cyan-400" /> 1:1 Video Call with Senior Engineer</li>
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 text-cyan-400" /> Live Monaco Collaborative Coding</li>
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 text-cyan-400" /> Detailed 1–10 Skill Evaluation Form</li>
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 text-cyan-400" /> Direct 70%+ Company Match Activation</li>
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 text-cyan-400" /> Direct Recruiter Connection Inbox</li>
                </ul>
              </div>

              <Link
                href="/dashboard/candidate"
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-400 to-teal-400 hover:brightness-110 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xl shadow-cyan-500/25 transition-all"
              >
                Book 1:1 Session Now <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Enterprise Recruiter Tier */}
            <div className={`p-8 rounded-3xl border flex flex-col justify-between space-y-8 hover:scale-[1.02] transition-all duration-300 ${cardBg}`}>
              <div className="space-y-5">
                <span className="text-xs font-black uppercase text-purple-400 tracking-wider">Company Recruiter</span>
                <div className="flex items-baseline gap-1.5">
                  <RupeeIcon className="h-7 w-7 text-purple-400" />
                  <span className="text-4xl sm:text-5xl font-black">14,999</span>
                  <span className={`text-xs font-bold ${subtleText}`}>/ month</span>
                </div>
                <p className={`text-xs sm:text-sm leading-relaxed ${subtleText}`}>
                  Unlimited direct outreach to candidates scoring ≥ 70% in your required engineering skills.
                </p>

                <ul className="space-y-3 pt-3 text-xs sm:text-sm">
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 text-purple-400" /> Post Unlimited Job Vacancies</li>
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 text-purple-400" /> Custom Rate Skills (1 to 10 points)</li>
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 text-purple-400" /> Custom Match Percentage (60%–90%)</li>
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 text-purple-400" /> Unlimited Direct Candidate Invites</li>
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 text-purple-400" /> Zero Agency / Placement Commission</li>
                </ul>
              </div>

              <Link
                href="/dashboard/admin"
                className={`w-full py-3.5 rounded-2xl border font-bold text-xs sm:text-sm flex items-center justify-center transition-all ${
                  isDark
                    ? "bg-purple-500/20 border-purple-500/40 hover:bg-purple-500/30 text-purple-200"
                    : "bg-purple-50 border-purple-200 hover:bg-purple-100 text-purple-800"
                }`}
              >
                Access Recruiter Portal
              </Link>
            </div>
          </div>
        </section>

        {/* ─────────────────────────────────────────────────────────────
           7. TESTIMONIALS SECTION
           ───────────────────────────────────────────────────────────── */}
        <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="if-section-label">
              Real Engineer Experiences
            </span>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight">
              Loved by Engineers &amp; Recruiters
            </h2>
            <p className={`text-sm sm:text-base ${subtleText}`}>
              See how Indian software engineers broke through the hiring noise with verified evaluations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, idx) => (
              <div
                key={idx}
                className={`p-8 rounded-3xl border flex flex-col justify-between space-y-6 hover:scale-[1.02] transition-all duration-300 ${cardBg}`}
              >
                <div className="space-y-4">
                  {/* Star Rating */}
                  <div className="flex items-center gap-1 text-amber-400">
                    {[...Array(t.stars)].map((_, sIdx) => (
                      <Star key={sIdx} className="h-4 w-4 fill-amber-400" />
                    ))}
                  </div>

                  <p className={`text-sm sm:text-base leading-relaxed italic ${isDark ? "text-slate-300" : "text-slate-700"}`}>
                    &ldquo;{t.text}&rdquo;
                  </p>
                </div>

                <div className="flex items-center gap-3.5 pt-4 border-t border-white/[0.08]">
                  <div className={`h-11 w-11 rounded-2xl bg-gradient-to-tr ${t.gradient} text-white font-black text-sm flex items-center justify-center shadow-md`}>
                    {t.initials}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm">{t.name}</h4>
                    <p className={`text-xs ${subtleText}`}>{t.role} • <span className="font-semibold text-cyan-400">{t.company}</span></p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ─────────────────────────────────────────────────────────────
           8. FINAL CALL TO ACTION (FULL BANNER)
           ───────────────────────────────────────────────────────────── */}
        <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="relative rounded-3xl border border-cyan-500/30 p-8 sm:p-16 bg-gradient-to-r from-cyan-500/15 via-teal-500/10 to-purple-600/15 backdrop-blur-xl text-center space-y-8 overflow-hidden shadow-2xl">
            {/* Ambient Background Glow in Final CTA */}
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-cyan-400/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-3xl mx-auto space-y-4">
              <span className="if-section-label">
                Start Today
              </span>
              <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight">
                Ready to Accelerate Your <br className="hidden sm:inline" />
                <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-purple-400 bg-clip-text text-transparent">
                  Engineering Career?
                </span>
              </h2>
              <p className={`text-sm sm:text-lg leading-relaxed max-w-2xl mx-auto ${isDark ? "text-slate-300" : "text-slate-700"}`}>
                Join thousands of software engineers practicing with verified experts and getting directly recruited by fast-growing engineering teams.
              </p>
            </div>

            <div className="relative z-10 flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link
                href="/dashboard/candidate"
                className="px-8 py-4 rounded-2xl bg-gradient-to-r from-cyan-400 to-teal-400 text-slate-950 font-black text-sm hover:brightness-110 transition-all shadow-xl shadow-cyan-500/25 hover:scale-[1.02] flex items-center gap-2"
              >
                Get Started as Candidate <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard/admin"
                className={`px-8 py-4 rounded-2xl border font-extrabold text-sm transition-all hover:scale-[1.02] ${
                  isDark
                    ? "bg-white/5 border-white/15 text-white hover:bg-white/10"
                    : "bg-white border-slate-300 text-slate-800 hover:bg-slate-100 shadow-sm"
                }`}
              >
                Employer Portal
              </Link>
            </div>
          </div>
        </section>

      </main>

      <Footer />
      <LandingChatbot />
    </div>
  );
}
