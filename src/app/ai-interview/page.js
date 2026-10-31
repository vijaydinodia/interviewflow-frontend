"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute/page";
import AIInterviewSetup from "@/components/ai-interview/AIInterviewSetup";
import { useTheme } from "@/custom_hook/UseTheme";

/**
 * Dedicated One-Page Immersive AI Interview Workspace (/ai-interview)
 * No sidebar, no dashboard navigation, no extraneous menus.
 */
export default function AIInterviewPage() {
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
      <div className="min-h-screen w-full bg-[#06080e] text-white p-2 sm:p-4 md:p-6 flex flex-col justify-start items-center">
        <main className="w-full max-w-7xl mx-auto">
          <AIInterviewSetup
            user={user}
            isDark={isDark}
            onExit={() => router.push("/dashboard/candidate")}
          />
        </main>
      </div>
    </ProtectedRoute>
  );
}
