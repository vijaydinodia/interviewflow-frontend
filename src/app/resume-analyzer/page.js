"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute/page";
import DashboardHeader from "../dashboard/_components/DashboardHeader";
import ResumeAnalyzerCore from "@/components/ResumeAnalyzer/ResumeAnalyzerCore";
import { useTheme } from "@/custom_hook/UseTheme";

export default function ResumeAnalyzerPage() {
  const router = useRouter();
  const { isDark } = useTheme();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const session = localStorage.getItem("interviewflow_session");
    if (!session) {
      router.push("/login");
      return;
    }
    try {
      setUser(JSON.parse(session));
    } catch {}
  }, [router]);

  return (
    <ProtectedRoute allowedRoles={["candidate", "admin", "superadmin"]}>
      <div className="min-h-screen bg-[#060D16] text-white">
        <DashboardHeader title="AI Resume Review + ATS Score" roleBadge="Candidate Tools" />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <ResumeAnalyzerCore user={user} isDark={isDark} />
        </main>
      </div>
    </ProtectedRoute>
  );
}
