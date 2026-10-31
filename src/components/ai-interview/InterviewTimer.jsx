"use client";

import React, { useEffect, useState } from "react";
import { Clock } from "lucide-react";

export default function InterviewTimer({ isRunning = true, onTick = null, className = "" }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setSeconds((prev) => {
        const next = prev + 1;
        if (onTick) onTick(next);
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning, onTick]);

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const formatted = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  return (
    <div className={`inline-flex items-center gap-1.5 text-slate-200 font-mono text-xs ${className}`}>
      <Clock className="w-3.5 h-3.5 text-slate-400" />
      <span>{formatted}</span>
    </div>
  );
}
