"use client";

import { useState, useEffect, useRef } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Sun,
  Moon,
  Bell,
  User as UserIcon,
  Key,
  LogOut,
  ChevronDown,
} from "lucide-react";

/**
 * Reusable DashboardLayout component
 *
 * Props:
 * - children: ReactNode
 * - sidebarItems: Array<{ id: string, label: string, icon: LucideIcon, badge?: string | number }>
 * - activeTab: string
 * - onTabChange: (tabId: string) => void
 * - title: string
 * - roleBadge: string
 * - user: { fullName?: string, firstName?: string, username?: string, email?: string, role?: string, avatarUrl?: string }
 * - isDark: boolean
 * - toggleTheme?: () => void
 * - onLogout?: () => void
 * - onViewProfile?: () => void
 * - onResetPassword?: () => void
 */
export default function DashboardLayout({
  children,
  sidebarItems = [],
  activeTab,
  onTabChange,
  title = "Dashboard",
  roleBadge,
  user,
  isDark = true,
  toggleTheme,
  onLogout,
  onViewProfile,
  onResetPassword,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close profile dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const userName =
    user?.fullName || user?.firstName || user?.username || "User";
  const userInitial = userName ? userName[0].toUpperCase() : "U";
  const userRole = roleBadge || user?.role || "User";

  return (
    <div
      className={`flex h-screen overflow-hidden ${
        isDark ? "bg-[#04080F] text-white" : "bg-slate-50 text-slate-900"
      }`}
    >
      {/* ── Mobile Backdrop ── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── Left Sidebar (Collapsible) ── */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 lg:static lg:z-auto flex flex-col flex-shrink-0 h-full border-r transition-all duration-300 overflow-hidden ${
          sidebarOpen ? "w-64" : "w-16"
        } ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } ${
          isDark
            ? "bg-[#080E18] border-white/8 text-white"
            : "bg-white border-slate-200 text-slate-900"
        }`}
      >
        {/* Logo Area */}
        <div className="flex items-center justify-between h-14 px-4 border-b border-inherit flex-shrink-0">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="h-8 w-8 flex-shrink-0 rounded-xl bg-gradient-to-tr from-sky-400 via-cyan-400 to-teal-400 flex items-center justify-center font-black text-xs text-[#0B151E] shadow-sm">
              iF
            </div>
            {sidebarOpen && (
              <span className="font-extrabold text-sm tracking-tight whitespace-nowrap">
                Interview<span className="text-cyan-400">Flow</span>
              </span>
            )}
          </div>
          {/* Mobile close button */}
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-white lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 py-3 space-y-1 overflow-y-auto min-h-0">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onTabChange?.(item.id);
                  setMobileOpen(false);
                }}
                title={!sidebarOpen ? item.label : undefined}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl mx-2 text-sm font-medium transition-all cursor-pointer ${
                  sidebarOpen ? "w-[calc(100%-1rem)]" : "w-10 justify-center !mx-auto !px-0"
                } ${
                  isActive
                    ? isDark
                      ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/20"
                      : "bg-indigo-50 text-indigo-700 border border-indigo-200"
                    : isDark
                    ? "text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent"
                }`}
              >
                {Icon && <Icon className="h-[18px] w-[18px] flex-shrink-0" />}
                {sidebarOpen && (
                  <span className="truncate flex-1 text-left text-xs font-semibold">
                    {item.label}
                  </span>
                )}
                {sidebarOpen && item.badge != null && item.badge !== "" && (
                  <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full font-bold bg-cyan-500/20 text-cyan-400 shrink-0">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Section */}
        <div
          className={`p-3 border-t flex flex-col gap-2 flex-shrink-0 ${
            isDark ? "border-white/8" : "border-slate-200"
          }`}
        >
          {/* Sidebar Toggle Button (desktop) */}
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            className={`hidden lg:flex w-full items-center justify-center h-9 rounded-xl border text-xs font-bold transition-all ${
              isDark
                ? "border-white/10 bg-white/5 text-slate-400 hover:text-white"
                : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
            }`}
          >
            {sidebarOpen ? (
              <ChevronLeft className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>

          {/* User Mini Card */}
          {user && (
            <div
              className={`flex items-center gap-2.5 p-1.5 rounded-xl ${
                !sidebarOpen ? "justify-center" : ""
              }`}
            >
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={userName}
                  className="h-8 w-8 rounded-lg object-cover border border-cyan-400/40 shrink-0"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-sky-400 via-cyan-400 to-teal-400 font-extrabold text-xs text-[#0B151E] shrink-0">
                  {userInitial}
                </div>
              )}
              {sidebarOpen && (
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold truncate leading-tight">
                    {userName}
                  </p>
                  <p className="text-[10px] text-slate-400 truncate capitalize">
                    {userRole}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </aside>

      {/* ── Main Layout Wrapper (Topbar + Main Content) ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header
          className={`h-14 sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 border-b backdrop-blur-xl transition-colors ${
            isDark
              ? "bg-[#04080F]/90 border-white/8 text-white"
              : "bg-white/90 border-slate-200 text-slate-900"
          }`}
        >
          {/* Left: Mobile Hamburger + Title + Role Badge */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className={`p-1.5 rounded-lg border lg:hidden transition-colors ${
                isDark
                  ? "border-white/10 text-slate-300 hover:bg-white/5"
                  : "border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
              aria-label="Toggle navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-sm tracking-tight">
                {title || "Dashboard"}
              </h1>
              {roleBadge && (
                <span
                  className={`hidden sm:inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    isDark
                      ? "border-cyan-400/30 bg-cyan-400/10 text-cyan-300"
                      : "border-indigo-200 bg-indigo-50 text-indigo-700"
                  }`}
                >
                  {roleBadge}
                </span>
              )}
            </div>
          </div>

          {/* Right: Theme Toggle, Notifications, User Avatar Dropdown */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Theme Toggle Button */}
            {toggleTheme && (
              <button
                type="button"
                onClick={toggleTheme}
                className={`h-9 w-9 rounded-xl border flex items-center justify-center transition-all ${
                  isDark
                    ? "border-white/10 bg-[#080E18] text-amber-400 hover:bg-white/5 hover:border-amber-400/30"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
                title={`Switch to ${isDark ? "Light" : "Dark"} Mode`}
              >
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            )}

            {/* Notification Bell (Static) */}
            <button
              type="button"
              className={`relative flex h-9 w-9 items-center justify-center rounded-xl border transition-all ${
                isDark
                  ? "border-white/10 bg-[#080E18] text-slate-400 hover:text-white hover:bg-white/5"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
              title="Notifications"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-cyan-400 ring-2 ring-[#04080F]" />
            </button>

            {/* User Avatar + Dropdown */}
            {user && (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className={`flex items-center gap-2 rounded-xl border p-1.5 transition-all ${
                    isDark
                      ? "border-white/10 bg-[#080E18] hover:border-cyan-400/40 hover:bg-white/5 text-white"
                      : "border-slate-200 bg-slate-50 hover:border-indigo-300 hover:bg-white text-slate-900"
                  }`}
                >
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={userName}
                      className="h-7 w-7 rounded-lg object-cover border border-cyan-400/40"
                    />
                  ) : (
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-tr from-sky-400 via-cyan-400 to-teal-400 font-extrabold text-xs text-[#0B151E]">
                      {userInitial}
                    </div>
                  )}
                  <span className="hidden md:block text-xs font-bold max-w-[100px] truncate">
                    {userName}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
                      profileDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* Dropdown Menu */}
                {profileDropdownOpen && (
                  <div
                    className={`absolute right-0 mt-2 w-52 rounded-2xl border p-2 shadow-2xl backdrop-blur-xl z-50 transition-all ${
                      isDark
                        ? "border-white/10 bg-[#080E18] text-white shadow-cyan-500/10"
                        : "border-slate-200 bg-white text-slate-900 shadow-slate-300/50"
                    }`}
                  >
                    <div className="px-3 py-2 border-b border-white/10 mb-1">
                      <p className="text-xs font-bold truncate">{userName}</p>
                      {user.email && (
                        <p className="text-[10px] text-slate-400 truncate">
                          {user.email}
                        </p>
                      )}
                    </div>

                    {onViewProfile && (
                      <button
                        type="button"
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          onViewProfile();
                        }}
                        className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                          isDark
                            ? "hover:bg-white/5 text-slate-200"
                            : "hover:bg-slate-100 text-slate-700"
                        }`}
                      >
                        <UserIcon className="h-4 w-4 text-cyan-400" />
                        View Profile
                      </button>
                    )}

                    {onResetPassword && (
                      <button
                        type="button"
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          onResetPassword();
                        }}
                        className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                          isDark
                            ? "hover:bg-white/5 text-slate-200"
                            : "hover:bg-slate-100 text-slate-700"
                        }`}
                      >
                        <Key className="h-4 w-4 text-amber-400" />
                        Reset Password
                      </button>
                    )}

                    {onLogout && (
                      <>
                        <div className="my-1 border-t border-white/10" />
                        <button
                          type="button"
                          onClick={() => {
                            setProfileDropdownOpen(false);
                            onLogout();
                          }}
                          className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-red-400 transition-colors ${
                            isDark ? "hover:bg-red-500/10" : "hover:bg-red-50"
                          }`}
                        >
                          <LogOut className="h-4 w-4 text-red-400" />
                          Logout
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
}

