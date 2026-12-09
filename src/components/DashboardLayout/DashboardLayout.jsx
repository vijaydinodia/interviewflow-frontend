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
      className={`flex h-screen overflow-hidden transition-colors ${
        isDark ? "bg-black text-zinc-50" : "bg-white text-zinc-950"
      }`}
    >
      {/* ── Mobile Backdrop ── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden transition-opacity"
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
            ? "bg-zinc-950 border-white/10 text-zinc-50"
            : "bg-white border-zinc-200 text-zinc-950"
        }`}
      >
        {/* Logo Area */}
        <div className="flex items-center justify-between h-14 px-4 border-b border-inherit flex-shrink-0">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div
              className={`h-8 w-8 flex-shrink-0 rounded-xl flex items-center justify-center font-black text-xs shadow-xs ${
                isDark ? "bg-white text-black" : "bg-zinc-950 text-white"
              }`}
            >
              iF
            </div>
            {sidebarOpen && (
              <span className="font-extrabold text-sm tracking-tight whitespace-nowrap">
                Interview<span className={isDark ? "text-zinc-400" : "text-zinc-500"}>Flow</span>
              </span>
            )}
          </div>
          {/* Mobile close button */}
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className={`p-1 rounded-lg lg:hidden transition-colors ${
              isDark ? "text-zinc-400 hover:text-white" : "text-zinc-500 hover:text-zinc-950"
            }`}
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
                      ? "bg-white text-black border border-white font-semibold shadow-xs"
                      : "bg-zinc-950 text-white border border-zinc-950 font-semibold shadow-xs"
                    : isDark
                    ? "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100 border border-transparent"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 border border-transparent"
                }`}
              >
                {Icon && <Icon className="h-[18px] w-[18px] flex-shrink-0" />}
                {sidebarOpen && (
                  <span className="truncate flex-1 text-left text-xs font-semibold">
                    {item.label}
                  </span>
                )}
                {sidebarOpen && item.badge != null && item.badge !== "" && (
                  <span
                    className={`ml-auto text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 ${
                      isActive
                        ? isDark
                          ? "bg-black/15 text-black"
                          : "bg-white/20 text-white"
                        : isDark
                        ? "bg-zinc-800 text-zinc-200"
                        : "bg-zinc-200 text-zinc-800"
                    }`}
                  >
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
            isDark ? "border-white/10" : "border-zinc-200"
          }`}
        >
          {/* Sidebar Toggle Button (desktop) */}
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            className={`hidden lg:flex w-full items-center justify-center h-9 rounded-xl border text-xs font-bold transition-all ${
              isDark
                ? "border-white/10 bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800"
                : "border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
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
                  className={`h-8 w-8 rounded-lg object-cover border shrink-0 ${
                    isDark ? "border-white/20" : "border-zinc-300"
                  }`}
                />
              ) : (
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-lg font-extrabold text-xs shrink-0 ${
                    isDark ? "bg-white text-black" : "bg-zinc-950 text-white"
                  }`}
                >
                  {userInitial}
                </div>
              )}
              {sidebarOpen && (
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold truncate leading-tight">
                    {userName}
                  </p>
                  <p className={`text-[10px] truncate capitalize ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>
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
              ? "bg-black/90 border-white/10 text-white"
              : "bg-white/90 border-zinc-200 text-zinc-950"
          }`}
        >
          {/* Left: Mobile Hamburger + Title + Role Badge */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className={`p-1.5 rounded-lg border lg:hidden transition-colors ${
                isDark
                  ? "border-white/10 text-zinc-300 hover:bg-zinc-900"
                  : "border-zinc-200 text-zinc-700 hover:bg-zinc-100"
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
                      ? "border-white/15 bg-zinc-900 text-zinc-200"
                      : "border-zinc-200 bg-zinc-100 text-zinc-800"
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
                    ? "border-white/10 bg-zinc-950 text-zinc-200 hover:bg-zinc-900 hover:border-white/25"
                    : "border-zinc-200 bg-zinc-50 text-zinc-800 hover:bg-zinc-100 hover:border-zinc-300"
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
                  ? "border-white/10 bg-zinc-950 text-zinc-400 hover:text-white hover:bg-zinc-900"
                  : "border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
              }`}
              title="Notifications"
            >
              <Bell className="h-4 w-4" />
              <span
                className={`absolute top-2 right-2 h-2 w-2 rounded-full ring-2 ${
                  isDark ? "bg-white ring-black" : "bg-zinc-950 ring-white"
                }`}
              />
            </button>

            {/* User Avatar + Dropdown */}
            {user && (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className={`flex items-center gap-2 rounded-xl border p-1.5 transition-all ${
                    isDark
                      ? "border-white/10 bg-zinc-950 hover:border-white/25 hover:bg-zinc-900 text-white"
                      : "border-zinc-200 bg-white hover:border-zinc-400 text-zinc-950"
                  }`}
                >
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={userName}
                      className={`h-7 w-7 rounded-lg object-cover border ${
                        isDark ? "border-white/20" : "border-zinc-300"
                      }`}
                    />
                  ) : (
                    <div
                      className={`flex h-7 w-7 items-center justify-center rounded-lg font-extrabold text-xs ${
                        isDark ? "bg-white text-black" : "bg-zinc-950 text-white"
                      }`}
                    >
                      {userInitial}
                    </div>
                  )}
                  <span className="hidden md:block text-xs font-bold max-w-[100px] truncate">
                    {userName}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      isDark ? "text-zinc-400" : "text-zinc-500"
                    } ${profileDropdownOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {/* Dropdown Menu */}
                {profileDropdownOpen && (
                  <div
                    className={`absolute right-0 mt-2 w-52 rounded-2xl border p-2 shadow-2xl backdrop-blur-xl z-50 transition-all ${
                      isDark
                        ? "border-white/10 bg-zinc-950 text-white"
                        : "border-zinc-200 bg-white text-zinc-950"
                    }`}
                  >
                    <div className={`px-3 py-2 border-b mb-1 ${isDark ? "border-white/10" : "border-zinc-200"}`}>
                      <p className="text-xs font-bold truncate">{userName}</p>
                      {user.email && (
                        <p className={`text-[10px] truncate ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>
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
                            ? "hover:bg-zinc-900 text-zinc-200"
                            : "hover:bg-zinc-100 text-zinc-800"
                        }`}
                      >
                        <UserIcon className="h-4 w-4" />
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
                            ? "hover:bg-zinc-900 text-zinc-200"
                            : "hover:bg-zinc-100 text-zinc-800"
                        }`}
                      >
                        <Key className="h-4 w-4" />
                        Reset Password
                      </button>
                    )}

                    {onLogout && (
                      <>
                        <div className={`my-1 border-t ${isDark ? "border-white/10" : "border-zinc-200"}`} />
                        <button
                          type="button"
                          onClick={() => {
                            setProfileDropdownOpen(false);
                            onLogout();
                          }}
                          className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                            isDark ? "text-red-400 hover:bg-red-500/10" : "text-red-600 hover:bg-red-50"
                          }`}
                        >
                          <LogOut className="h-4 w-4" />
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
