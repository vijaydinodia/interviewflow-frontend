"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute/page";
import DashboardHeader from "../_components/DashboardHeader";
import ComplaintManagerTab from "@/components/ComplaintManagerTab/page";
import { useTheme } from "@/custom_hook/UseTheme";

export default function ComplaintsDashboardPage() {
  const router = useRouter();
  const { isDark } = useTheme();
  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const session = localStorage.getItem("interviewflow_session");
      if (session) {
        setUser(JSON.parse(session));
      }
    } catch (e) {}
  }, []);

  const role = (user?.role || "").toLowerCase();
  const isAdmin = role.includes("admin") || role.includes("superadmin");

  return (
    <ProtectedRoute>
      <div className={`min-h-screen ${isDark ? "bg-[#070D12]" : "bg-slate-50"} transition-colors`}>
        <DashboardHeader
          title="AI Complaint Resolver"
          roleBadge={user?.role?.toUpperCase() || "SUPPORT"}
        />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <ComplaintManagerTab user={user} isAdmin={isAdmin} />
        </main>
      </div>
    </ProtectedRoute>
  );
}
