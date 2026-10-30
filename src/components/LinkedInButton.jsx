"use client";

import { useState } from "react";
import axios from "axios";
import { api, API_URL } from "@/api";
import { useTheme } from "@/custom_hook/UseTheme";
import { Sparkles, X, Key, UserCheck, Shield, ArrowRight, Loader2, Info } from "lucide-react";

export default function LinkedInButton({
  role = "candidate",
  label = "Continue with LinkedIn",
  className = "",
  onSuccess,
  onError,
}) {
  const { isDark } = useTheme();
  const [isLoading, setIsLoading] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [demoProfiles] = useState([
    {
      name: "Alex Morgan",
      email: "alex.morgan.tech@linkedin-test.com",
      role: role || "candidate",
      headline: "Full Stack Engineer | React & Node.js",
      picture: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    },
    {
      name: "Sarah Chen",
      email: "sarah.chen.interviews@linkedin-test.com",
      role: "interviewer",
      headline: "Senior Technical Interviewer & Staff Architect",
      picture: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
    },
  ]);

  const [customProfile, setCustomProfile] = useState({
    name: "",
    email: "",
  });

  // Handle click on the LinkedIn button
  const handleClick = async () => {
    setIsLoading(true);

    try {
      // Check if backend has live LinkedIn OAuth credentials configured
      const statusRes = await api.get("/auth/linkedin/status").catch(() => null);
      const isConfigured = statusRes?.data?.configured;

      if (isConfigured) {
        // Redirect directly to backend OAuth initiate endpoint
        const currentOrigin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
        const redirectUrl = `${API_URL}/api/auth/linkedin?frontendUrl=${encodeURIComponent(currentOrigin)}&role=${encodeURIComponent(role)}`;
        window.location.href = redirectUrl;
        return;
      }

      // If not configured, open the interactive helper modal
      setIsLoading(false);
      setShowConfigModal(true);
    } catch (err) {
      console.warn("LinkedIn status check warning:", err);
      setIsLoading(false);
      setShowConfigModal(true);
    }
  };

  // Perform instant simulated login with profile data
  const handleSimulatedLogin = async (profile) => {
    setIsLoading(true);
    try {
      const response = await api.post("/auth/linkedin", {
        profile: {
          email: profile.email,
          name: profile.name,
          firstName: profile.name.split(" ")[0] || "LinkedIn",
          lastName: profile.name.split(" ").slice(1).join(" ") || "Member",
          picture: profile.picture || null,
        },
        role: profile.role || role || "candidate",
      });

      const data = response.data;
      if (data && data.success && data.token) {
        localStorage.setItem("interviewflow_token", data.token);
        localStorage.setItem("interviewflow_session", JSON.stringify(data.user));

        if (onSuccess) {
          onSuccess(data);
        } else {
          // Redirect to role dashboard
          const r = (data.user?.role || role || "").toLowerCase().replace(/[\s_-]/g, "");
          let dest = "/dashboard/candidate";
          if (r === "superadmin") dest = "/dashboard/super-admin";
          else if (r === "admin" || r === "company") dest = "/dashboard/admin";
          else if (r === "interviewer") dest = "/dashboard/interviewer";
          window.location.href = dest;
        }
      } else {
        throw new Error(data?.message || "Failed to sign in with LinkedIn.");
      }
    } catch (err) {
      console.error("Direct LinkedIn auth error:", err);
      setIsLoading(false);
      if (onError) {
        onError(err.response?.data?.message || err.message);
      } else {
        alert(err.response?.data?.message || err.message || "Failed to sign in.");
      }
    }
  };

  return (
    <>
      {/* LinkedIn Action Button */}
      <button
        type="button"
        onClick={handleClick}
        disabled={isLoading}
        className={`w-full relative flex items-center justify-center gap-3 py-3 px-4 rounded-xl border text-sm font-bold transition-all duration-200 select-none ${
          isDark
            ? "bg-[#091422] hover:bg-[#0E1E33] border-sky-900/40 text-slate-100 hover:border-sky-500/50 shadow-sm hover:shadow-cyan-500/10"
            : "bg-white hover:bg-slate-50 border-slate-200 text-slate-800 hover:border-blue-300 shadow-sm hover:shadow-md"
        } ${className}`}
      >
        {isLoading ? (
          <Loader2 className="w-5 h-5 animate-spin text-[#0A66C2]" />
        ) : (
          <svg className="w-5 h-5 shrink-0 text-[#0A66C2]" fill="currentColor" viewBox="0 0 24 24">
            <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
          </svg>
        )}
        <span>{isLoading ? "Connecting..." : label}</span>
      </button>

      {/* Interactive Helper / Demo Dialog when Client ID is not configured yet */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div
            className={`max-w-lg w-full rounded-2xl border p-6 shadow-2xl relative transition-all text-left ${
              isDark ? "bg-[#0B151E] border-white/10 text-white" : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            {/* Close button */}
            <button
              onClick={() => setShowConfigModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Title */}
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A66C2]/15 text-[#0A66C2]">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-bold">LinkedIn Authentication</h3>
                <p className="text-xs text-slate-400">OAuth 2.0 / OpenID Connect Setup</p>
              </div>
            </div>

            {/* Notice */}
            <div className={`p-3.5 rounded-xl border text-xs mb-5 flex items-start gap-2.5 ${
              isDark ? "bg-sky-500/10 border-sky-500/30 text-sky-200" : "bg-sky-50 border-sky-200 text-sky-900"
            }`}>
              <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
              <span>
                To connect real live LinkedIn accounts, add your <strong>LINKEDIN_CLIENT_ID</strong> and <strong>LINKEDIN_CLIENT_SECRET</strong> in backend <code>.env</code>.
                In the meantime, you can test the complete LinkedIn login experience with 1-click test profiles below!
              </span>
            </div>

            {/* Quick Test Profiles */}
            <div className="space-y-3 mb-5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                ⚡ 1-Click Instant LinkedIn Test Login
              </label>

              {demoProfiles.map((p, idx) => (
                <div
                  key={idx}
                  onClick={() => handleSimulatedLogin(p)}
                  className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all hover:scale-[1.01] ${
                    isDark
                      ? "bg-white/5 border-white/10 hover:border-cyan-400/50 hover:bg-white/10"
                      : "bg-slate-50 border-slate-200 hover:border-blue-400 hover:bg-blue-50/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={p.picture}
                      alt={p.name}
                      className="w-10 h-10 rounded-full object-cover border border-cyan-400/30"
                    />
                    <div>
                      <p className="text-sm font-bold flex items-center gap-2">
                        {p.name}
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-400/15 text-cyan-400 font-semibold uppercase">
                          {p.role}
                        </span>
                      </p>
                      <p className="text-xs text-slate-400">{p.email}</p>
                    </div>
                  </div>
                  <div className="text-cyan-400 p-2">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              ))}
            </div>

            {/* Custom Email Input */}
            <div className="pt-2 border-t border-white/10">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Or test with your own name & email
              </label>
              <div className="grid grid-cols-2 gap-2 mb-3">
                <input
                  type="text"
                  placeholder="Your Name"
                  value={customProfile.name}
                  onChange={(e) => setCustomProfile({ ...customProfile, name: e.target.value })}
                  className={`px-3 py-2 rounded-lg border text-xs outline-none ${
                    isDark ? "bg-[#060B11] border-white/15 text-white" : "bg-slate-50 border-slate-300 text-slate-900"
                  }`}
                />
                <input
                  type="email"
                  placeholder="your.email@example.com"
                  value={customProfile.email}
                  onChange={(e) => setCustomProfile({ ...customProfile, email: e.target.value })}
                  className={`px-3 py-2 rounded-lg border text-xs outline-none ${
                    isDark ? "bg-[#060B11] border-white/15 text-white" : "bg-slate-50 border-slate-300 text-slate-900"
                  }`}
                />
              </div>
              <button
                type="button"
                disabled={!customProfile.email}
                onClick={() =>
                  handleSimulatedLogin({
                    name: customProfile.name || "Custom Member",
                    email: customProfile.email,
                    role: role || "candidate",
                  })
                }
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-400 via-cyan-400 to-teal-400 text-[#0B151E] font-bold text-xs shadow hover:brightness-110 disabled:opacity-40 transition-all"
              >
                Sign In with this Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
