"use client";

import React, { useEffect, useRef, useState } from "react";
import { User, Video, VideoOff, Mic, MicOff, Wifi } from "lucide-react";

/**
 * CandidateVideoPanel
 * Top-Right 1:1 Aspect Ratio Panel:
 * - Exactly 1:1 aspect ratio with object-fit: cover
 * - Real camera stream
 * - Rounded corners matching the interviewer panel
 * - Displays "You"
 * - Displays microphone status, camera status, and connection status
 * - Subtle active-camera indicator / glowing border when speaking
 */
export default function CandidateVideoPanel({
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
  const [micActivityLevel, setMicActivityLevel] = useState(0);

  // Monitor microphone volume for subtle green active-speaking border
  useEffect(() => {
    let animId = null;
    if (!audioAnalyser || micMuted) {
      setMicActivityLevel(0);
      return;
    }

    const dataArray = new Uint8Array(audioAnalyser.frequencyBinCount);
    const updateLevel = () => {
      try {
        audioAnalyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < 16; i++) sum += dataArray[i];
        const avg = sum / 16;
        setMicActivityLevel(avg / 255);
      } catch {}
      animId = requestAnimationFrame(updateLevel);
    };

    animId = requestAnimationFrame(updateLevel);
    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [audioAnalyser, micMuted]);

  // Connect active video track to videoRef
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

      // 1. If stream prop provided with live track, use it directly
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

      // 2. Otherwise request hardware userMedia
      try {
        setCameraError(null);
        if (!navigator.mediaDevices?.getUserMedia) {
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
          setCameraError(err.message || "Camera permission needed.");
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

  const isSpeakingNow = isCandidateSpeaking || micActivityLevel > 0.12;

  return (
    <div className={`relative flex flex-col items-end ${className}`}>
      {/* ── 1:1 Aspect Ratio Container ── */}
      <div
        className={`relative w-full aspect-square rounded-2xl sm:rounded-3xl overflow-hidden bg-[#0a0d14] border transition-all duration-300 shadow-2xl flex items-center justify-center group ${
          isSpeakingNow
            ? "border-emerald-500/90 ring-2 ring-emerald-500/40 shadow-[0_0_35px_rgba(16,185,129,0.3)]"
            : isListening
            ? "border-emerald-500/50 ring-1 ring-emerald-500/20"
            : "border-slate-800/80 hover:border-slate-700"
        }`}
        style={{ aspectRatio: "1 / 1" }}
      >
        {/* Active Camera Video Feed */}
        {!cameraOff && !cameraError ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover -scale-x-100"
            style={{
              aspectRatio: "1 / 1",
              objectFit: "cover",
            }}
          />
        ) : (
          /* Camera Off / Fallback Portrait */
          <div className="flex flex-col items-center justify-center gap-2 p-4 text-center">
            <div className="w-16 h-16 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-400 shadow-inner">
              <User className="w-8 h-8" />
            </div>
            <span className="text-xs font-semibold text-slate-300">
              {candidateName}
            </span>
            <span className="text-[10px] text-slate-500">
              {cameraOff ? "Camera turned off" : "Camera unavailable"}
            </span>
          </div>
        )}

        {/* Top-Right: Connection Status Badge */}
        <div className="absolute top-3 right-3 z-20">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/80 border border-slate-800 text-[11px] font-semibold text-slate-300 backdrop-blur-md shadow-md">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span className="text-[10px]">Connected</span>
          </div>
        </div>

        {/* Top-Left: Active Speaking / Listening Badge */}
        {isSpeakingNow && (
          <div className="absolute top-3 left-3 z-20">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-[11px] font-semibold text-emerald-300 backdrop-blur-md shadow-lg animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>Speaking</span>
            </div>
          </div>
        )}

        {/* Bottom Floating Glass Pill: ● You (left) & Camera/Mic Status (right) */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between z-20 pointer-events-none">
          {/* Candidate Label */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/85 border border-slate-800/90 text-white font-medium text-xs backdrop-blur-md shadow-xl">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="font-semibold text-white tracking-tight text-xs">
              {candidateName || "You"}
            </span>
          </div>

          {/* Device Indicators (Mic & Cam) */}
          <div className="flex items-center gap-1.5">
            <div
              className={`p-1.5 rounded-lg border backdrop-blur-md transition-colors ${
                micMuted
                  ? "bg-rose-500/20 border-rose-500/40 text-rose-300"
                  : "bg-slate-950/80 border-slate-800 text-emerald-400"
              }`}
              title={micMuted ? "Mic Muted" : "Mic Active"}
            >
              {micMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            </div>

            <div
              className={`p-1.5 rounded-lg border backdrop-blur-md transition-colors ${
                cameraOff
                  ? "bg-rose-500/20 border-rose-500/40 text-rose-300"
                  : "bg-slate-950/80 border-slate-800 text-emerald-400"
              }`}
              title={cameraOff ? "Camera Off" : "Camera On"}
            >
              {cameraOff ? <VideoOff className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
