"use client";

import React, { useEffect, useRef, useState } from "react";
import { User, Video, VideoOff, Mic, MicOff, AlertCircle } from "lucide-react";

/**
 * CandidateVideo
 * Candidate webcam video feed matching reference UI design:
 * - 16:9 aspect-video rounded-2xl card
 * - Bottom-left floating glass pill: ● You (green dot)
 * - Bottom-right floating glass pills: Camera On, Mic On
 */
export default function CandidateVideo({
  candidateName = "You",
  stream = null,
  micMuted = false,
  cameraOff = false,
  isListening = false,
  isCandidateSpeaking = false,
  audioAnalyser = null,
  onToggleMic = null,
  onToggleCamera = null,
  className = "",
}) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraError, setCameraError] = useState(null);

  // Initialize and manage camera feed
  useEffect(() => {
    let active = true;

    async function initCamera() {
      if (cameraOff) {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }
        if (videoRef.current) videoRef.current.srcObject = null;
        return;
      }

      // 1. If stream prop already contains an active video track, use it directly
      if (stream && stream.getVideoTracks().length > 0) {
        const videoTrack = stream.getVideoTracks()[0];
        if (videoTrack.readyState === "live") {
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
          setCameraError(null);
          return;
        }
      }

      // 2. Otherwise fallback to requesting userMedia
      try {
        setCameraError(null);
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error("Camera API not supported in this browser.");
        }

        const userStream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
          audio: false,
        });

        if (!active) {
          userStream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = userStream;
        if (videoRef.current) {
          videoRef.current.srcObject = userStream;
        }
      } catch (err) {
        if (active) {
          setCameraError(err.message || "Camera permission denied or camera unavailable.");
        }
      }
    }

    initCamera();

    return () => {
      active = false;
      if (streamRef.current && streamRef.current !== stream) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [cameraOff, stream]);

  return (
    <div className="w-full flex flex-col gap-2 select-none">
      {/* ── Main Candidate Video Card ── */}
      <div
        className={`relative w-full aspect-video rounded-2xl overflow-hidden bg-[#0c0f17] border border-slate-800/80 shadow-2xl flex items-center justify-center group ${className}`}
      >
        {/* Active Camera Video Feed */}
        {!cameraOff && !cameraError ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover scale-x-[-1]"
          />
        ) : (
          /* Camera Off / Denied Fallback Card */
          <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-b from-slate-900 to-[#0c0f17] text-slate-400 gap-3">
            <div className="w-20 h-20 rounded-full bg-slate-800/90 border border-slate-700/80 flex items-center justify-center shadow-inner">
              <User className="w-10 h-10 text-slate-400" />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-slate-200">{candidateName}</p>
              <p className="text-xs text-slate-500 mt-0.5">
                {cameraOff ? "Camera is turned off" : cameraError ? "Camera unavailable" : "No camera stream"}
              </p>
            </div>
            {cameraError && (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs mt-1">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Audio-only mode</span>
              </div>
            )}
          </div>
        )}

        {/* Bottom Left Floating Glass Pill: ● You */}
        <div className="absolute bottom-3 left-3 z-20">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/85 border border-slate-800/90 text-white font-medium text-xs backdrop-blur-md shadow-xl">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-semibold text-slate-100">{candidateName}</span>
          </div>
        </div>

        {/* Bottom Right Floating Glass Pills: Camera On & Mic On */}
        <div className="absolute bottom-3 right-3 flex items-center gap-2 z-20">
          {/* Camera Pill */}
          <button
            type="button"
            onClick={onToggleCamera}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold backdrop-blur-md shadow-xl transition-colors ${
              cameraOff
                ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                : "bg-slate-950/85 text-slate-200 border-slate-800/90 hover:text-white"
            }`}
            title={cameraOff ? "Turn Camera On" : "Turn Camera Off"}
          >
            {cameraOff ? (
              <VideoOff className="w-3.5 h-3.5 text-rose-400" />
            ) : (
              <Video className="w-3.5 h-3.5 text-indigo-400" />
            )}
            <span>{cameraOff ? "Camera Off" : "Camera On"}</span>
          </button>

          {/* Mic Pill */}
          <button
            type="button"
            onClick={onToggleMic}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold backdrop-blur-md shadow-xl transition-colors ${
              micMuted
                ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                : "bg-slate-950/85 text-slate-200 border-slate-800/90 hover:text-white"
            }`}
            title={micMuted ? "Unmute Microphone" : "Mute Microphone"}
          >
            {micMuted ? (
              <MicOff className="w-3.5 h-3.5 text-rose-400" />
            ) : (
              <Mic className="w-3.5 h-3.5 text-emerald-400" />
            )}
            <span>{micMuted ? "Mic Muted" : "Mic On"}</span>
          </button>
        </div>
      </div>

      {/* Spacer to match interviewer status text below card */}
      <div className="h-4" />
    </div>
  );
}
