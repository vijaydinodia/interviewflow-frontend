"use client";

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
  Terminal,
  Award,
  BookOpen,
  Star,
  Building2,
  Briefcase,
  ChevronRight,
  Check,
  Mail,
  SlidersHorizontal,
  Target,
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
  { value: "10,000+", label: "1:1 Mock Interviews Completed", icon: VideoIcon, accent: "text-zinc-100" },
  { value: "4,500+", label: "Verified Senior Engineers", icon: ShieldCheck, accent: "text-zinc-100" },
  { value: "120+", label: "Direct Hiring Tech Companies", icon: Building2, accent: "text-zinc-100" },
  { value: "88%", label: "Direct Placement Rate (≥70%)", icon: Target, accent: "text-zinc-100" },
];

// 4-step end-to-end workflow
export const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "1:1 Live Mock Interview",
    desc: "Book sessions with verified senior engineers from Google, Amazon, and top startups. Solve real problems on a live Monaco code editor with multi-language execution.",
    icon: VideoIcon,
    tag: "Candidate & Interviewer",
    color: "from-zinc-200 to-zinc-400",
  },
  {
    step: "02",
    title: "Granular 1–10 Skill Ratings",
    desc: "After the session, the interviewer grades your specific technical skills out of 10 across DSA, System Design, and Code Cleanliness with structured written feedback.",
    icon: Award,
    tag: "Verified Evaluation",
    color: "from-zinc-200 to-zinc-400",
  },
  {
    step: "03",
    title: "Company Sets Skill Weights",
    desc: "Hiring companies post open technical roles with custom target ratings for each required skill and choose their minimum match percentage threshold.",
    icon: SlidersHorizontal,
    tag: "Recruiter Portal",
    color: "from-zinc-200 to-zinc-400",
  },
  {
    step: "04",
    title: "Direct Recruiter Outreach",
    desc: "Zero manual applications or resume spam. Companies directly email qualifying candidates, who respond and schedule final rounds inside their portal inbox.",
    icon: Mail,
    tag: "Direct Hiring",
    color: "from-zinc-200 to-zinc-400",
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
    color: "",
    border: "",
    btnColor: "",
    featured: true,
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
    color: "",
    border: "",
    btnColor: "",
    featured: false,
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
    color: "",
    border: "",
    btnColor: "",
    featured: false,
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
    gradient: "",
    accent: "",
  },
  {
    icon: Terminal,
    title: "Monaco Code Editor",
    description: "Full-featured VS Code engine with syntax highlighting, IntelliSense autocomplete, custom themes, and Judge0 multi-language compiler.",
    badge: "Judge0 Engine",
    gradient: "",
    accent: "",
  },
  {
    icon: BookOpen,
    title: "1,000+ DSA Problems",
    description: "Comprehensive bank categorized by patterns: Graphs, Dynamic Programming, Trees, System Design, with test cases and complexity analysis.",
    badge: "Curated Library",
    gradient: "",
    accent: "",
  },
  {
    icon: Award,
    title: "Verified Skill Scorecard",
    description: "Objective 1-10 granular rating matrix across discrete competencies verified by experienced FAANG and unicorn engineering mentors.",
    badge: "1–10 Rubric",
    gradient: "",
    accent: "",
  },
  {
    icon: Briefcase,
    title: "Direct Company Hiring",
    description: "Skip resume black holes. Recruiters set exact skill weights and reach out directly to candidates meeting 70%+ match scores.",
    badge: "Zero Resume Spam",
    gradient: "",
    accent: "",
  },
  {
    icon: Sparkles,
    title: "AI Interview Practice",
    description: "24/7 autonomous AI simulated interviewer with voice recognition, dynamic coding challenges, and instant diagnostics feedback.",
    badge: "24/7 Available",
    gradient: "",
    accent: "",
  },
];

// Testimonials data
const TESTIMONIALS = [
  {
    name: "Rahul Sharma",
    role: "Senior SDE-1",
    company: "PhonePe",
    initials: "RS",
    stars: 5,
    text: "The 1:1 mock interview gave me unvarnished, actionable feedback on my concurrency and distributed caching knowledge. Two weeks later, PhonePe reached out directly through the portal because of my 9/10 score.",
  },
  {
    name: "Priya Nair",
    role: "Frontend Engineer",
    company: "Swiggy",
    initials: "PN",
    stars: 5,
    text: "No other platform evaluates you on actual coding nuances with a calibrated 1-10 rubric. The direct recruiter outreach bypassed resume screening entirely and I closed my dream role in 10 days.",
  },
  {
    name: "Ankit Verma",
    role: "Lead Interviewer",
    company: "Razorpay",
    initials: "AV",
    stars: 5,
    text: "Mentoring candidates while earning transparent compensation in Rupees has been fantastic. The integrated Monaco editor and structured evaluation form make conducting high-signal interviews effortless.",
  },
];

export default function HomePage() {
  const { isDark } = useTheme();

  // Monochrome theme-aware utility classes (Vercel / shadcn inspired)
  const cardBg = isDark
    ? "bg-zinc-950 border-white/10 text-zinc-50 hover:border-white/25"
    : "bg-white border-zinc-200 text-zinc-950 shadow-sm hover:border-zinc-400";
  const innerBg = isDark
    ? "bg-zinc-900/60 border-white/10"
    : "bg-zinc-50 border-zinc-200";
  const dividerBorder = isDark ? "border-white/10" : "border-zinc-200";
  const subtleText = isDark ? "text-zinc-400" : "text-zinc-600";
  const highlightText = isDark ? "text-zinc-200" : "text-zinc-800";

  const primaryCta = isDark
    ? "bg-white text-black hover:bg-zinc-200"
    : "bg-zinc-950 text-white hover:bg-zinc-800";
  const secondaryCta = isDark
    ? "bg-zinc-900 text-white border border-white/15 hover:bg-zinc-800"
    : "bg-zinc-100 text-zinc-900 border border-zinc-200 hover:bg-zinc-200";

  const iconBox = isDark
    ? "bg-zinc-900 border-white/15 text-white"
    : "bg-zinc-100 border-zinc-200 text-zinc-950";
  const pillBadge = isDark
    ? "bg-zinc-900 border-white/10 text-zinc-300"
    : "bg-zinc-100 border-zinc-200 text-zinc-700";

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 ${isDark ? "bg-black text-zinc-50" : "bg-white text-zinc-950"}`}>
      <Header />

      {/* Main Content Area */}
      <main className="flex-1 pt-24 pb-20 space-y-24 sm:space-y-32 overflow-hidden">

        {/* ─────────────────────────────────────────────────────────────
           1. HERO SECTION
           ───────────────────────────────────────────────────────────── */}
        <section className="relative px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pt-6 sm:pt-12">
          {/* Subtle Monochrome Grid & Neutral Radial Spotlight */}
          <div
            className="absolute inset-x-0 -top-24 h-[640px] pointer-events-none -z-10 opacity-60"
            style={{
              backgroundImage: isDark
                ? "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)"
                : "linear-gradient(to right, rgba(0,0,0,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.04) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
              maskImage: "radial-gradient(ellipse 70% 60% at 50% 25%, #000 30%, transparent 100%)",
              WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 50% 25%, #000 30%, transparent 100%)",
            }}
          />
          <div
            className={`absolute -top-24 left-1/2 -translate-x-1/2 w-[680px] h-[420px] rounded-full blur-3xl pointer-events-none -z-10 ${
              isDark ? "bg-white/[0.04]" : "bg-zinc-950/[0.03]"
            }`}
          />

          <div className="text-center space-y-8 max-w-4xl mx-auto">
            {/* Social Trust Badge */}
            <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs sm:text-sm font-semibold tracking-wide animate-fade-in-up ${
              isDark
                ? "border-white/15 bg-zinc-950 text-zinc-200"
                : "border-zinc-200 bg-zinc-50 text-zinc-800"
            }`}>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>Trusted by 10,000+ Engineers Across India</span>
            </div>

            {/* Large Hero Headline */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.06]">
              The Complete Technical <br className="hidden sm:inline" />
              <span className={isDark ? "text-zinc-400" : "text-zinc-500"}>
                Interview Platform
              </span>
            </h1>

            {/* Hero Subheadline */}
            <p className={`text-base sm:text-xl max-w-2xl mx-auto leading-relaxed font-normal ${subtleText}`}>
              Book live 1-to-1 mock interviews with verified senior engineers, receive verified ratings out of 10 across technical skills, and let companies directly connect with you based on your verified performance.
            </p>

            {/* 3 CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
              <Link
                href="/dashboard/candidate"
                className={`px-7 py-3.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${primaryCta}`}
              >
                <VideoIcon className="h-4 w-4" /> Start Mock Interview
              </Link>

              <Link
                href="/dashboard/admin"
                className={`px-7 py-3.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${secondaryCta}`}
              >
                <Building2 className="h-4 w-4" /> Hire Pre-Vetted Talent
              </Link>

              <Link
                href="/compiler"
                className={`px-6 py-3.5 rounded-xl font-semibold text-sm transition-all flex items-center gap-2 ${secondaryCta}`}
              >
                <Terminal className="h-4 w-4" /> Open Code Runner
              </Link>
            </div>

            {/* 4 Trust Stat Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 max-w-3xl mx-auto">
              {[
                { value: "10,000+", label: "Interviews" },
                { value: "4,500+", label: "Engineers" },
                { value: "120+", label: "Companies" },
                { value: "88%", label: "Success Rate" },
              ].map((pill, i) => (
                <div
                  key={i}
                  className={`p-3.5 rounded-2xl border text-center transition-all ${
                    isDark ? "bg-zinc-950 border-white/10" : "bg-white border-zinc-200 shadow-xs"
                  }`}
                >
                  <p className={`text-lg sm:text-xl font-black tracking-tight ${isDark ? "text-white" : "text-zinc-950"}`}>
                    {pill.value}
                  </p>
                  <p className={`text-[11px] font-semibold uppercase tracking-wider ${subtleText}`}>
                    {pill.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Hero Product Preview Card */}
          <div className={`mt-14 max-w-5xl mx-auto rounded-3xl border p-2 sm:p-3 transition-colors ${
            isDark
              ? "border-white/10 bg-zinc-950/60 shadow-2xl"
              : "border-zinc-200 bg-zinc-100/70 shadow-xl"
          }`}>
            <div className={`rounded-2xl border overflow-hidden ${cardBg} p-5 sm:p-8 space-y-6`}>
              {/* Product Card Toolbar */}
              <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5 ${dividerBorder}`}>
                <div className="flex items-center gap-3.5">
                  <div className={`h-11 w-11 rounded-xl border flex items-center justify-center font-bold ${iconBox}`}>
                    <VideoIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm sm:text-base flex items-center gap-2 flex-wrap">
                      <span>Full-Stack Technical Mock Session • Room:</span>
                      <span className={`font-mono text-xs px-2 py-0.5 rounded-md border ${pillBadge}`}>
                        IF-9281-LIVE
                      </span>
                    </h3>
                    <p className={`text-xs ${subtleText}`}>
                      Interviewer: Senior SDE at Tech Unicorn • Candidate: Rahul Sharma
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full border flex items-center gap-1.5 ${pillBadge}`}>
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    Session Completed
                  </span>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
                    isDark ? "bg-white text-black border-white" : "bg-zinc-950 text-white border-zinc-950"
                  }`}>
                    88% Company Match
                  </span>
                </div>
              </div>

              {/* Grid: Code Editor Preview (Left) & Skill Scorecard (Right) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Left: Code Editor Preview (7 cols) */}
                <div className={`lg:col-span-7 rounded-xl border p-4 space-y-3 font-mono text-xs ${innerBg}`}>
                  <div className={`flex items-center justify-between border-b pb-2 text-[11px] ${dividerBorder} ${subtleText}`}>
                    <span className={`flex items-center gap-1.5 font-bold ${isDark ? "text-zinc-200" : "text-zinc-900"}`}>
                      <Terminal className="h-3.5 w-3.5" /> Solution.cpp • Judge0 Multi-Language Runner
                    </span>
                    <span className={`font-bold flex items-center gap-1.5 ${isDark ? "text-emerald-400" : "text-emerald-600"}`}>
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      All 3 Testcases Passed (2ms)
                    </span>
                  </div>
                  <pre className={`leading-relaxed overflow-x-auto text-[11px] py-1 ${isDark ? "text-zinc-300" : "text-zinc-800"}`}>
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
                  <div className={`p-3 rounded-lg border text-[11px] flex items-center justify-between font-mono ${
                    isDark
                      ? "bg-zinc-950 border-white/10 text-zinc-300"
                      : "bg-white border-zinc-200 text-zinc-700"
                  }`}>
                    <span>Input: [8, 9, 7, 10], Target: 17</span>
                    <span className={`font-bold ${isDark ? "text-emerald-400" : "text-emerald-600"}`}>
                      Output: [1, 0] ✓ Accepted
                    </span>
                  </div>
                </div>

                {/* Right: Verified Skill Scorecard (5 cols) */}
                <div className={`lg:col-span-5 rounded-xl border p-4 space-y-3 ${innerBg}`}>
                  <div className={`flex items-center justify-between border-b pb-2 ${dividerBorder}`}>
                    <span className="text-xs font-bold flex items-center gap-1.5">
                      <Award className="h-4 w-4" /> Verified Skill Scorecard
                    </span>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      isDark ? "bg-white text-black" : "bg-zinc-950 text-white"
                    }`}>
                      4.8 / 5.0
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
                        <span className={`px-2 py-0.5 rounded-md border font-mono font-bold text-[11px] flex items-center gap-1 ${pillBadge}`}>
                          <Star className="h-2.5 w-2.5 fill-current" />
                          {item.rating}/10
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Direct hiring match status */}
                  <div className={`p-3 rounded-xl border text-xs space-y-1 ${
                    isDark
                      ? "bg-zinc-950 border-white/15 text-zinc-200"
                      : "bg-white border-zinc-300 text-zinc-900"
                  }`}>
                    <div className="flex items-center justify-between font-bold">
                      <span className="flex items-center gap-1">
                        <Sparkles className="h-3.5 w-3.5" /> High Match (88% ≥ 70%)
                      </span>
                      <span className={`text-[10px] uppercase font-bold flex items-center gap-1 ${isDark ? "text-emerald-400" : "text-emerald-600"}`}>
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Direct Invite Sent
                      </span>
                    </div>
                    <p className={`text-[11px] leading-snug ${subtleText}`}>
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
            <p className={`text-xs font-bold tracking-widest uppercase ${subtleText}`}>
              Engineers from Top Tech Companies Interview &amp; Hire on InterviewFlow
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
                      ? "bg-zinc-950 border-white/10 text-zinc-300 hover:border-white/30 hover:text-white"
                      : "bg-white border-zinc-200 text-zinc-700 shadow-xs hover:border-zinc-400 hover:text-zinc-950"
                  }`}
                >
                  <span className={`h-6 w-6 rounded-lg border flex items-center justify-center font-black text-xs ${iconBox}`}>
                    {company.symbol}
                  </span>
                  <span className="font-bold text-sm tracking-tight">{company.name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─────────────────────────────────────────────────────────────
           3. HOW IT WORKS (4-STEP PIPELINE)
           ───────────────────────────────────────────────────────────── */}
        <section id="why" className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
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
                  className={`p-7 rounded-2xl border flex flex-col justify-between space-y-5 relative overflow-hidden group transition-all duration-200 ${cardBg}`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className={`text-3xl font-black font-mono ${isDark ? "text-zinc-600" : "text-zinc-300"}`}>
                        {item.step}
                      </span>
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border uppercase tracking-wider ${pillBadge}`}>
                        {item.tag}
                      </span>
                    </div>

                    <div className={`h-11 w-11 rounded-xl border flex items-center justify-center ${iconBox}`}>
                      <Icon className="h-5 w-5" />
                    </div>

                    <h3 className="text-lg font-bold tracking-tight">
                      {item.title}
                    </h3>

                    <p className={`text-xs sm:text-sm leading-relaxed ${subtleText}`}>
                      {item.desc}
                    </p>
                  </div>

                  <div className={`pt-3 border-t flex items-center text-xs font-semibold gap-1 ${dividerBorder} ${isDark ? "text-zinc-300 group-hover:text-white" : "text-zinc-700 group-hover:text-zinc-950"}`}>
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
        <section id="features" className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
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
                  className={`p-7 rounded-2xl border flex flex-col justify-between space-y-6 relative overflow-hidden group transition-all duration-200 ${cardBg}`}
                >
                  <div className="space-y-4 relative z-10">
                    <div className="flex items-center justify-between">
                      <div className={`h-11 w-11 rounded-xl border flex items-center justify-center ${iconBox}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${pillBadge}`}>
                        {feature.badge}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold tracking-tight">
                      {feature.title}
                    </h3>

                    <p className={`text-sm leading-relaxed ${subtleText}`}>
                      {feature.description}
                    </p>
                  </div>

                  <div className={`pt-4 border-t flex items-center text-xs font-semibold gap-1.5 relative z-10 ${dividerBorder} ${isDark ? "text-zinc-300 group-hover:text-white" : "text-zinc-700 group-hover:text-zinc-950"}`}>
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
                className={`p-8 rounded-2xl border flex flex-col justify-between space-y-8 transition-all duration-200 ${cardBg} ${
                  portal.featured
                    ? isDark
                      ? "border-white/25"
                      : "border-zinc-950"
                    : ""
                }`}
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${pillBadge}`}>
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
                        <Check className={`h-4 w-4 shrink-0 mt-0.5 ${isDark ? "text-white" : "text-zinc-950"}`} />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={`pt-4 border-t ${dividerBorder}`}>
                  <Link
                    href={portal.link}
                    className={`w-full py-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all ${
                      portal.featured ? primaryCta : secondaryCta
                    }`}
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
            <div className={`p-8 rounded-2xl border flex flex-col justify-between space-y-8 transition-all duration-200 ${cardBg}`}>
              <div className="space-y-5">
                <span className={`text-xs font-bold uppercase tracking-wider ${subtleText}`}>Free Starter</span>
                <div className="flex items-baseline gap-1.5">
                  <RupeeIcon className="h-7 w-7" />
                  <span className="text-4xl sm:text-5xl font-black tracking-tight">0</span>
                  <span className={`text-xs font-semibold ${subtleText}`}>/ forever</span>
                </div>
                <p className={`text-xs sm:text-sm leading-relaxed ${subtleText}`}>
                  Perfect for exploring curated DSA questions and peer problem-solving without payment.
                </p>

                <ul className="space-y-3 pt-3 text-xs sm:text-sm">
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 shrink-0" /> 1,000+ Algorithmic Questions</li>
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 shrink-0" /> In-Browser Judge0 Code Runner</li>
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 shrink-0" /> Submission Tracker &amp; Heatmap</li>
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 shrink-0" /> Public Candidate Profile</li>
                </ul>
              </div>

              <Link
                href="/dashboard/candidate"
                className={`w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center transition-all ${secondaryCta}`}
              >
                Start Practicing Free
              </Link>
            </div>

            {/* Pro Mock Tier (Featured) */}
            <div className={`p-8 rounded-2xl border flex flex-col justify-between space-y-8 relative overflow-hidden transition-all duration-200 ${cardBg} ${
              isDark
                ? "border-white/35 ring-1 ring-white/20 shadow-2xl"
                : "border-zinc-950 ring-1 ring-zinc-950/15 shadow-xl"
            }`}>
              <div className={`absolute top-5 right-5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                isDark ? "bg-white text-black" : "bg-zinc-950 text-white"
              }`}>
                Most Popular
              </div>

              <div className="space-y-5">
                <span className={`text-xs font-bold uppercase tracking-wider ${isDark ? "text-white" : "text-zinc-950"}`}>
                  Verified Mock Interview
                </span>
                <div className="flex items-baseline gap-1.5">
                  <RupeeIcon className="h-7 w-7" />
                  <span className="text-4xl sm:text-5xl font-black tracking-tight">999</span>
                  <span className={`text-xs font-semibold ${subtleText}`}>/ 1:1 session</span>
                </div>
                <p className={`text-xs sm:text-sm leading-relaxed ${subtleText}`}>
                  Full 60-minute live session with a verified FAANG or unicorn engineering interviewer.
                </p>

                <ul className="space-y-3 pt-3 text-xs sm:text-sm">
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 shrink-0" /> 1:1 Video Call with Senior Engineer</li>
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 shrink-0" /> Live Monaco Collaborative Coding</li>
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 shrink-0" /> Detailed 1–10 Skill Evaluation Form</li>
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 shrink-0" /> Direct 70%+ Company Match Activation</li>
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 shrink-0" /> Direct Recruiter Connection Inbox</li>
                </ul>
              </div>

              <Link
                href="/dashboard/candidate"
                className={`w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all ${primaryCta}`}
              >
                Book 1:1 Session Now <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Enterprise Recruiter Tier */}
            <div className={`p-8 rounded-2xl border flex flex-col justify-between space-y-8 transition-all duration-200 ${cardBg}`}>
              <div className="space-y-5">
                <span className={`text-xs font-bold uppercase tracking-wider ${subtleText}`}>Company Recruiter</span>
                <div className="flex items-baseline gap-1.5">
                  <RupeeIcon className="h-7 w-7" />
                  <span className="text-4xl sm:text-5xl font-black tracking-tight">14,999</span>
                  <span className={`text-xs font-semibold ${subtleText}`}>/ month</span>
                </div>
                <p className={`text-xs sm:text-sm leading-relaxed ${subtleText}`}>
                  Unlimited direct outreach to candidates scoring ≥ 70% in your required engineering skills.
                </p>

                <ul className="space-y-3 pt-3 text-xs sm:text-sm">
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 shrink-0" /> Post Unlimited Job Vacancies</li>
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 shrink-0" /> Custom Rate Skills (1 to 10 points)</li>
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 shrink-0" /> Custom Match Percentage (60%–90%)</li>
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 shrink-0" /> Unlimited Direct Candidate Invites</li>
                  <li className={`flex items-center gap-2.5 ${highlightText}`}><Check className="h-4 w-4 shrink-0" /> Zero Agency / Placement Commission</li>
                </ul>
              </div>

              <Link
                href="/dashboard/admin"
                className={`w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center transition-all ${secondaryCta}`}
              >
                Access Recruiter Portal
              </Link>
            </div>
          </div>
        </section>

        {/* ─────────────────────────────────────────────────────────────
           7. TESTIMONIALS SECTION
           ───────────────────────────────────────────────────────────── */}
        <section id="testimonials" className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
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
                className={`p-8 rounded-2xl border flex flex-col justify-between space-y-6 transition-all duration-200 ${cardBg}`}
              >
                <div className="space-y-4">
                  {/* Star Rating */}
                  <div className={`flex items-center gap-1 ${isDark ? "text-zinc-200" : "text-zinc-900"}`}>
                    {[...Array(t.stars)].map((_, sIdx) => (
                      <Star key={sIdx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>

                  <p className={`text-sm sm:text-base leading-relaxed italic ${isDark ? "text-zinc-300" : "text-zinc-700"}`}>
                    &ldquo;{t.text}&rdquo;
                  </p>
                </div>

                <div className={`flex items-center gap-3.5 pt-4 border-t ${dividerBorder}`}>
                  <div className={`h-11 w-11 rounded-xl font-black text-sm flex items-center justify-center ${
                    isDark ? "bg-white text-black" : "bg-zinc-950 text-white"
                  }`}>
                    {t.initials}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">{t.name}</h4>
                    <p className={`text-xs ${subtleText}`}>
                      {t.role} • <span className={`font-semibold ${isDark ? "text-zinc-200" : "text-zinc-900"}`}>{t.company}</span>
                    </p>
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
          <div className={`relative rounded-3xl border p-8 sm:p-16 text-center space-y-8 overflow-hidden ${
            isDark
              ? "bg-zinc-950 border-white/15 shadow-2xl"
              : "bg-zinc-50 border-zinc-200 shadow-sm"
          }`}>
            <div className="relative z-10 max-w-3xl mx-auto space-y-4">
              <span className="if-section-label">
                Start Today
              </span>
              <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight">
                Ready to Accelerate Your <br className="hidden sm:inline" />
                <span className={isDark ? "text-zinc-400" : "text-zinc-500"}>
                  Engineering Career?
                </span>
              </h2>
              <p className={`text-sm sm:text-lg leading-relaxed max-w-2xl mx-auto ${subtleText}`}>
                Join thousands of software engineers practicing with verified experts and getting directly recruited by fast-growing engineering teams.
              </p>
            </div>

            <div className="relative z-10 flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link
                href="/dashboard/candidate"
                className={`px-8 py-4 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${primaryCta}`}
              >
                Get Started as Candidate <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard/admin"
                className={`px-8 py-4 rounded-xl font-bold text-sm transition-all ${secondaryCta}`}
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
