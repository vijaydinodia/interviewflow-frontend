"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute/page";
import DashboardHeader from "../../_components/DashboardHeader";
import AIInterviewerTab from "@/components/AIInterviewerTab/page";
import { useTheme } from "@/custom_hook/UseTheme";

export default function CandidateAIInterviewPage() {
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
    <ProtectedRoute allowedRoles={["candidate"]}>
      <div className="min-h-screen bg-[#0B151E] text-white">
        <DashboardHeader title="AI Mock Interviewer" roleBadge="Candidate" />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <AIInterviewerTab user={user} isDark={isDark} />
        </main>
      </div>
    </ProtectedRoute>
  );
}
