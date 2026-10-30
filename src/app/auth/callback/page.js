"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, AlertCircle, Loader2, ArrowRight } from "lucide-react";
import { useTheme } from "@/custom_hook/UseTheme";

function CallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isDark } = useTheme();

  const [status, setStatus] = useState("processing"); // "processing" | "success" | "error"
  const [errorMessage, setErrorMessage] = useState("");
  const [userProfile, setUserProfile] = useState(null);

  useEffect(() => {
    try {
      const token = searchParams.get("token");
      const userRaw = searchParams.get("user");
      const error = searchParams.get("error");
      const isNew = searchParams.get("isNew") === "true";

      if (error) {
        setStatus("error");
        setErrorMessage(decodeURIComponent(error));
        return;
      }

      if (!token || !userRaw) {
        setStatus("error");
        setErrorMessage("Invalid authentication response. Missing token or user profile.");
        return;
      }

      // Parse user profile
      const user = JSON.parse(decodeURIComponent(userRaw));
      setUserProfile(user);

      // Save token and session into localStorage
      localStorage.setItem("interviewflow_token", token);
      localStorage.setItem("interviewflow_session", JSON.stringify(user));

      setStatus("success");

      // Determine dashboard destination based on role
      const role = (user.role || "").toLowerCase().replace(/[\s_-]/g, "");
      let destination = "/dashboard/candidate";
      if (role === "superadmin") {
        destination = "/dashboard/super-admin";
      } else if (role === "admin" || role === "company" || role === "companyadmin") {
        destination = "/dashboard/admin";
      } else if (role === "interviewer") {
        destination = "/dashboard/interviewer";
      }

      // Smooth delay for user feedback then redirect
      const timer = setTimeout(() => {
        window.location.href = destination;
      }, 1200);

      return () => clearTimeout(timer);
    } catch (err) {
      console.error("LinkedIn callback handling error:", err);
      setStatus("error");
      setErrorMessage(err.message || "Failed to process LinkedIn authentication.");
    }
  }, [searchParams, router]);

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${
      isDark ? "bg-[#060B11] text-white" : "bg-slate-50 text-slate-900"
    }`}>
      <div className={`max-w-md w-full p-8 rounded-2xl border text-center shadow-2xl transition-all ${
        isDark ? "bg-[#0B151E] border-white/10" : "bg-white border-slate-200"
      }`}>
        {/* Brand Header */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-sky-400 via-cyan-400 to-teal-400 font-extrabold text-[#0B151E] text-base shadow">
            iF
          </div>
          <span className="text-lg font-bold tracking-tight">
            Interview<span className="text-cyan-400">Flow</span>
          </span>
        </div>

        {/* Processing State */}
        {status === "processing" && (
          <div className="py-6 space-y-4">
            <div className="relative inline-flex items-center justify-center">
              <div className="h-16 w-16 rounded-full border-4 border-cyan-400/20 border-t-cyan-400 animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <svg className="w-6 h-6 text-[#0A66C2]" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
                </svg>
              </div>
            </div>
            <h2 className="text-xl font-bold">Connecting to LinkedIn...</h2>
            <p className="text-xs text-slate-400">
              Verifying your profile and preparing your personalized workspace.
            </p>
          </div>
        )}

        {/* Success State */}
        {status === "success" && (
          <div className="py-6 space-y-4">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 animate-bounce">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h2 className="text-xl font-bold text-emerald-400">
              Welcome, {userProfile?.fullName || userProfile?.firstName || "Member"}!
            </h2>
            <p className="text-xs text-slate-400">
              LinkedIn authentication confirmed. Redirecting to your dashboard...
            </p>
            <div className="pt-2">
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 animate-pulse rounded-full" />
              </div>
            </div>
          </div>
        )}

        {/* Error State */}
        {status === "error" && (
          <div className="py-6 space-y-4">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10 border border-red-500/30 text-red-400">
              <AlertCircle className="h-8 w-8" />
            </div>
            <h2 className="text-xl font-bold text-red-400">Sign In Failed</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              {errorMessage || "Unable to complete authentication with LinkedIn."}
            </p>
            <div className="pt-3">
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-gradient-to-r from-sky-400 via-cyan-400 to-teal-400 text-[#0B151E] font-bold text-sm shadow hover:brightness-110 transition-all"
              >
                <span>Return to Login</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function LinkedInCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#060B11] text-white">
          <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
        </div>
      }
    >
      <CallbackHandler />
    </Suspense>
  );
}
