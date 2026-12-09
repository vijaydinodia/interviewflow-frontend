"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, User, Home, Menu, X, Sun, Moon, LayoutDashboard, Code2 } from "lucide-react";
import { useTheme } from "@/custom_hook/UseTheme";

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, toggleTheme, isDark } = useTheme();

  useEffect(() => {
    const savedSession = localStorage.getItem("interviewflow_session");
    if (savedSession) {
      try {
        setUser(JSON.parse(savedSession));
      } catch {
        setUser(null);
      }
    }
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem("interviewflow_session");
    localStorage.removeItem("interviewflow_token");
    sessionStorage.removeItem("interviewflow_session_temp");
    setUser(null);
    router.push("/login");
  };

  const getDashboardUrl = (role) => {
    const r = (role || "").toLowerCase().replace(/[\s_-]/g, "");
    if (r === "superadmin") return "/dashboard/super-admin";
    if (r === "admin" || r === "company" || r === "companyadmin") return "/dashboard/admin";
    if (r === "interviewer") return "/dashboard/interviewer";
    return "/dashboard/candidate";
  };

  const dashboardUrl = user ? getDashboardUrl(user.role) : "/login";

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 w-full backdrop-blur-xl border-b transition-colors duration-300 ${
        isDark
          ? "bg-black/85 border-white/10 text-white"
          : "bg-white/85 border-zinc-200 text-zinc-950"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
        <Link href={user ? dashboardUrl : "/"} className="flex items-center gap-2.5 sm:gap-3 group">
          <div
            className={`flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl font-black text-xs sm:text-sm transition-transform group-hover:scale-105 ${
              isDark ? "bg-white text-black" : "bg-zinc-950 text-white"
            }`}
          >
            iF
          </div>
          <span
            className={`text-lg sm:text-xl font-bold tracking-tight font-sans ${
              isDark ? "text-white" : "text-zinc-950"
            }`}
          >
            Interview<span className={isDark ? "text-zinc-400" : "text-zinc-500"}>Flow</span>
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav
          className={`hidden md:flex items-center gap-6 lg:gap-8 text-xs lg:text-sm font-medium ${
            isDark ? "text-zinc-400" : "text-zinc-600"
          }`}
        >
          {user ? (
            <>
              <Link
                href={dashboardUrl}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  isDark
                    ? "bg-white text-black hover:bg-zinc-200"
                    : "bg-zinc-950 text-white hover:bg-zinc-800"
                }`}
              >
                <LayoutDashboard className="w-4 h-4" /> Dashboard
              </Link>
              <Link
                href="/compiler"
                className={`flex items-center gap-1.5 font-semibold transition-colors ${
                  pathname === "/compiler"
                    ? isDark
                      ? "text-white"
                      : "text-zinc-950"
                    : isDark
                    ? "text-zinc-400 hover:text-white"
                    : "text-zinc-600 hover:text-zinc-950"
                }`}
              >
                <Code2 className="w-4 h-4" /> Online Compiler
              </Link>
              <Link
                href="/profile"
                className={`flex items-center gap-1.5 transition-colors ${
                  pathname === "/profile"
                    ? isDark
                      ? "text-white font-semibold"
                      : "text-zinc-950 font-semibold"
                    : isDark
                    ? "hover:text-white"
                    : "hover:text-zinc-950"
                }`}
              >
                <User className="w-4 h-4" /> Profile
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/"
                className={`flex items-center gap-1.5 transition-colors ${
                  pathname === "/"
                    ? isDark
                      ? "text-white font-semibold"
                      : "text-zinc-950 font-semibold"
                    : isDark
                    ? "hover:text-white"
                    : "hover:text-zinc-950"
                }`}
              >
                <Home className="w-4 h-4" /> Home
              </Link>
              <Link
                href="/compiler"
                className={`flex items-center gap-1.5 font-semibold transition-colors ${
                  pathname === "/compiler"
                    ? isDark
                      ? "text-white"
                      : "text-zinc-950"
                    : isDark
                    ? "text-zinc-300 hover:text-white"
                    : "text-zinc-700 hover:text-zinc-950"
                }`}
              >
                <Code2 className="w-4 h-4" /> Online Compiler
              </Link>
              <Link href="#features" className={isDark ? "hover:text-white transition-colors" : "hover:text-zinc-950 transition-colors"}>
                Features
              </Link>
              <Link href="#why" className={isDark ? "hover:text-white transition-colors" : "hover:text-zinc-950 transition-colors"}>
                Why Us
              </Link>
              <Link href="#testimonials" className={isDark ? "hover:text-white transition-colors" : "hover:text-zinc-950 transition-colors"}>
                Reviews
              </Link>
            </>
          )}
        </nav>

        {/* Right side controls */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            onClick={toggleTheme}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-all active:scale-95 ${
              isDark
                ? "bg-zinc-900 border-white/15 hover:border-white/30 text-zinc-200 hover:text-white"
                : "bg-zinc-100 border-zinc-200 hover:border-zinc-400 text-zinc-800 hover:text-zinc-950"
            }`}
            title={`Switch to ${isDark ? "Light" : "Dark"} Mode`}
          >
            {isDark ? (
              <>
                <Moon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Dark</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Light</span>
              </>
            )}
          </button>

          {user ? (
            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                href="/profile"
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                  pathname === "/profile"
                    ? isDark
                      ? "bg-white text-black border-white"
                      : "bg-zinc-950 text-white border-zinc-950"
                    : isDark
                    ? "bg-zinc-900 border-white/10 text-zinc-200 hover:border-white/30 hover:text-white"
                    : "bg-zinc-100 border-zinc-200 text-zinc-800 hover:border-zinc-400 hover:text-zinc-950"
                }`}
              >
                <User className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate max-w-[120px] sm:max-w-none">{user.fullName || user.email}</span>
              </Link>
              <button
                onClick={handleLogout}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                  isDark
                    ? "bg-red-500/10 text-red-400 hover:bg-red-500/20 border-red-500/20"
                    : "bg-red-50 text-red-600 hover:bg-red-100 border-red-200"
                }`}
                title="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 sm:gap-3">
              <Link
                href="/register"
                className={`rounded-full px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-bold transition-all active:scale-95 whitespace-nowrap ${
                  isDark
                    ? "bg-white text-black hover:bg-zinc-200"
                    : "bg-zinc-950 text-white hover:bg-zinc-800"
                }`}
              >
                Start Free Trial
              </Link>
              <Link
                href="/login"
                className={`hidden xs:inline text-xs sm:text-sm font-semibold transition-colors ${
                  isDark ? "text-zinc-300 hover:text-white" : "text-zinc-600 hover:text-zinc-950"
                }`}
              >
                Sign In
              </Link>
            </div>
          )}

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`md:hidden p-2 rounded-xl border focus:outline-none transition-colors ${
              isDark
                ? "bg-zinc-900 border-white/10 text-zinc-300 hover:text-white"
                : "bg-zinc-100 border-zinc-200 text-zinc-700 hover:text-zinc-950"
            }`}
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          className={`md:hidden backdrop-blur-xl border-b px-6 py-5 flex flex-col gap-3 text-sm font-semibold ${
            isDark
              ? "bg-black/95 border-white/10 text-zinc-300"
              : "bg-white/95 border-zinc-200 text-zinc-700"
          }`}
        >
          {!user && (
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`transition-colors py-1 flex items-center gap-2 ${
                isDark ? "hover:text-white" : "hover:text-zinc-950"
              }`}
            >
              <Home className="w-4 h-4" /> Home Page
            </Link>
          )}

          {user && (
            <>
              <Link
                href={dashboardUrl}
                onClick={() => setMobileMenuOpen(false)}
                className={`transition-colors py-1 flex items-center gap-2 font-bold ${
                  isDark ? "text-white" : "text-zinc-950"
                }`}
              >
                <LayoutDashboard className="w-4 h-4" /> Go to Dashboard
              </Link>
              <Link
                href="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className={`transition-colors py-1 flex items-center gap-2 ${
                  isDark ? "hover:text-white" : "hover:text-zinc-950"
                }`}
              >
                <User className="w-4 h-4" /> My Profile
              </Link>
            </>
          )}

          {!user && (
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className={`font-bold py-1 border-t pt-3 ${
                isDark ? "text-white border-white/10" : "text-zinc-950 border-zinc-200"
              }`}
            >
              Sign In to Account
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
