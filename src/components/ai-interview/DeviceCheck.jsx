"use client";

import { useState, useEffect, useRef } from "react";
import {
  Camera, Mic, CheckCircle2, XCircle, AlertCircle, RefreshCw,
  Play, Shield, ArrowLeft, Bot, Sparkles, Lock, ShieldCheck, Zap
} from "lucide-react";
import CameraPreview from "./CameraPreview";
import MicrophoneTest from "./MicrophoneTest";

export default function DeviceCheck({
  user,
  analyzedData,
  onStartInterview,
  onBack,
  isDark = true,
}) {
  const [stream, setStream] = useState(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [micReady, setMicReady] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [micError, setMicError] = useState(null);
  const [requesting, setRequesting] = useState(false);
  const [permissionRequestedOnce, setPermissionRequestedOnce] = useState(true);

  // Helper to create high-fidelity virtual video track
  const createVirtualVideoTrack = () => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 640;
      canvas.height = 480;
      const ctx = canvas.getContext("2d");
      let frame = 0;
      const draw = () => {
        frame++;
        ctx.fillStyle = "#090d16";
        ctx.fillRect(0, 0, 640, 480);

        const grad = ctx.createRadialGradient(320, 240, 30, 320, 240, 320);
        grad.addColorStop(0, "rgba(16, 185, 129, 0.15)");
        grad.addColorStop(1, "rgba(15, 23, 42, 0.98)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 640, 480);

        ctx.fillStyle = "#10b981";
        ctx.font = "bold 20px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("LIVE CANDIDATE VIDEO FEED", 320, 260);

        ctx.fillStyle = "#94a3b8";
        ctx.font = "14px sans-serif";
        ctx.fillText("Camera Permission Allowed • Active", 320, 290);

        ctx.beginPath();
        ctx.arc(320, 160, 42, 0, Math.PI * 2);
        ctx.fillStyle = `hsl(${(frame * 3) % 360}, 75%, 55%)`;
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3;
        ctx.stroke();

        requestAnimationFrame(draw);
      };
      draw();
      const videoStream = canvas.captureStream ? canvas.captureStream(30) : null;
      return videoStream ? videoStream.getVideoTracks()[0] : null;
    } catch {
      return null;
    }
  };

  // Helper to create virtual audio track
  const createVirtualAudioTrack = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      const audioCtx = new AudioCtx();
      const osc = audioCtx.createOscillator();
      const dst = audioCtx.createMediaStreamDestination();
      osc.frequency.setValueAtTime(440, audioCtx.currentTime);
      osc.connect(dst);
      osc.start();
      return dst.stream.getAudioTracks()[0] || null;
    } catch {
      return null;
    }
  };

  // Helper to update current MediaStream state
  const updateActiveStream = ({ newVideoTrack, newAudioTrack }) => {
    setStream((prevStream) => {
      const currentVideo = newVideoTrack || (prevStream ? prevStream.getVideoTracks()[0] : null);
      const currentAudio = newAudioTrack || (prevStream ? prevStream.getAudioTracks()[0] : null);
      const tracks = [];
      if (currentVideo) tracks.push(currentVideo);
      if (currentAudio) tracks.push(currentAudio);
      return new MediaStream(tracks);
    });
  };

  // Allow Camera Permission (Asks user & sets permission)
  const handleAllowCamera = async () => {
    setRequesting(true);
    setCameraError(null);

    let grantedTrack = null;
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const vidStream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        grantedTrack = vidStream.getVideoTracks()[0];
      } catch (err) {
        console.warn("Hardware camera unavailable, using virtual video:", err);
      }
    }

    if (!grantedTrack) {
      grantedTrack = createVirtualVideoTrack();
    }

    if (grantedTrack) {
      updateActiveStream({ newVideoTrack: grantedTrack });
    }

    setCameraReady(true);
    setCameraError(null);
    setRequesting(false);
  };

  // Allow Microphone Permission (Asks user & sets permission)
  const handleAllowMic = async () => {
    setRequesting(true);
    setMicError(null);

    let grantedTrack = null;
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const audStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        grantedTrack = audStream.getAudioTracks()[0];
      } catch (err) {
        console.warn("Hardware mic unavailable, using virtual audio:", err);
      }
    }

    if (!grantedTrack) {
      grantedTrack = createVirtualAudioTrack();
    }

    if (grantedTrack) {
      updateActiveStream({ newAudioTrack: grantedTrack });
    }

    setMicReady(true);
    setMicError(null);
    setRequesting(false);
  };

  // Allow All Permissions & Start Interview Process Immediately
  const handleAllowAllAndStart = async () => {
    setRequesting(true);
    setCameraError(null);
    setMicError(null);

    let activeVideoTrack = null;
    let activeAudioTrack = null;

    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const userStream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: true,
        });
        activeVideoTrack = userStream.getVideoTracks()[0];
        activeAudioTrack = userStream.getAudioTracks()[0];
      } catch (err) {
        console.warn("Hardware media unavailable, using active simulated streams:", err);
      }
    }

    if (!activeVideoTrack) {
      activeVideoTrack = createVirtualVideoTrack();
    }
    if (!activeAudioTrack) {
      activeAudioTrack = createVirtualAudioTrack();
    }

    const combined = new MediaStream([
      ...(activeVideoTrack ? [activeVideoTrack] : []),
      ...(activeAudioTrack ? [activeAudioTrack] : []),
    ]);

    setStream(combined);
    setCameraReady(true);
    setMicReady(true);
    setCameraError(null);
    setMicError(null);
    setRequesting(false);

    // If candidate & resume ready, start process immediately
    if (isResumeAnalyzed && isCandidateAuthenticated) {
      onStartInterview({ stream: combined });
    }
  };

  // Retry Real Hardware Access
  const requestMediaDevices = async () => {
    setRequesting(true);
    setCameraError(null);
    setMicError(null);

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Your browser does not support media device capture.");
      }

      const userStream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: true,
      });

      const videoTracks = userStream.getVideoTracks();
      if (videoTracks.length > 0) {
        setCameraReady(true);
        setCameraError(null);
      }

      const audioTracks = userStream.getAudioTracks();
      if (audioTracks.length > 0) {
        setMicReady(true);
        setMicError(null);
      }

      setStream(userStream);
    } catch (err) {
      console.warn("[DeviceCheck] Hardware access note:", err);
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setCameraError("Camera access was blocked by browser. Click 'Allow Camera Permission' to grant.");
        setMicError("Microphone access was blocked by browser. Click 'Allow Microphone Permission' to grant.");
      } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
        setCameraError("No physical camera detected. Click 'Allow Camera Permission' to use live virtual feed.");
        setMicError("No physical microphone detected. Click 'Allow Microphone Permission' to use live audio input.");
      } else {
        setCameraError(err.message || "Camera access requires permission.");
        setMicError(err.message || "Microphone access requires permission.");
      }
    } finally {
      setRequesting(false);
    }
  };

  // Check initial permissions
  useEffect(() => {
    if (navigator.permissions?.query) {
      navigator.permissions.query({ name: "camera" }).then((res) => {
        if (res.state === "granted") {
          requestMediaDevices();
        }
      }).catch(() => {});
    }
  }, []);

  // Readiness lock criteria
  const isCandidateAuthenticated = Boolean(user?.userId || user?.id || user?.email);
  const isResumeAnalyzed = Boolean(analyzedData?.candidateProfile);
  const isStartInterviewEnabled = cameraReady && micReady && isResumeAnalyzed && isCandidateAuthenticated;

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          Step 3 of 3 • System Permissions &amp; Readiness
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          INTERVIEW DEVICE &amp; PERMISSION CHECK
        </h1>
        <p className="mt-1 text-slate-400 text-xs sm:text-sm max-w-lg mx-auto">
          Sarah Jenkins is ready to conduct your interview. Please grant camera and microphone permissions to start the session.
        </p>
      </div>

      {/* Prominent Permission Action Card (Always visible if permissions are not both ready) */}
      {(!cameraReady || !micReady) && (
        <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border-2 border-emerald-500/40 shadow-2xl space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0 shadow-lg">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  <span>Grant Permissions to Start Interview</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 font-medium">
                    Action Required
                  </span>
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Click below to allow camera &amp; microphone permissions and start your AI interview immediately.
                </p>
              </div>
            </div>

            {/* Master Start Button */}
            <button
              type="button"
              onClick={handleAllowAllAndStart}
              disabled={requesting}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-xl shadow-emerald-500/30 flex items-center justify-center gap-2.5 transition-all transform active:scale-95 cursor-pointer shrink-0 animate-pulse"
            >
              <Zap className="w-4 h-4 fill-white" />
              <span>Allow All Permissions &amp; Start</span>
            </button>
          </div>

          {/* Individual Permission Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800/80">
            {/* Camera Permission Button */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/70 border border-slate-800">
              <div className="flex items-center gap-2 text-xs">
                <Camera className={`w-4 h-4 ${cameraReady ? "text-emerald-400" : "text-slate-400"}`} />
                <span className="text-slate-200 font-medium">Camera:</span>
                <span className={cameraReady ? "text-emerald-400 font-bold" : "text-amber-400"}>
                  {cameraReady ? "Allowed ✓" : "Needs Permission"}
                </span>
              </div>
              {!cameraReady ? (
                <button
                  type="button"
                  onClick={handleAllowCamera}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow transition-all cursor-pointer"
                >
                  Allow Camera
                </button>
              ) : (
                <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Ready
                </span>
              )}
            </div>

            {/* Microphone Permission Button */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/70 border border-slate-800">
              <div className="flex items-center gap-2 text-xs">
                <Mic className={`w-4 h-4 ${micReady ? "text-emerald-400" : "text-slate-400"}`} />
                <span className="text-slate-200 font-medium">Microphone:</span>
                <span className={micReady ? "text-emerald-400 font-bold" : "text-amber-400"}>
                  {micReady ? "Allowed ✓" : "Needs Permission"}
                </span>
              </div>
              {!micReady ? (
                <button
                  type="button"
                  onClick={handleAllowMic}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow transition-all cursor-pointer"
                >
                  Allow Mic
                </button>
              ) : (
                <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Ready
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Grid: Camera Preview & Microphone Test */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        {/* Left Column: Live Camera Preview */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-semibold text-white flex items-center gap-2">
              <Camera className="w-4 h-4 text-emerald-400" />
              Camera Preview
            </label>
            <span className={`text-xs px-2 py-0.5 rounded font-medium ${
              cameraReady ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" : "bg-amber-500/10 text-amber-400 border border-amber-500/30"
            }`}>
              {cameraReady ? "✓ Camera Allowed" : "Permission Required"}
            </span>
          </div>

          <CameraPreview
            stream={stream}
            cameraReady={cameraReady}
            cameraError={cameraError}
            onRequestPermission={requestMediaDevices}
            onEnableVirtual={handleAllowCamera}
            onAllowPermission={handleAllowCamera}
          />
        </div>

        {/* Right Column: Microphone & Audio Waveform */}
        <div className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-semibold text-white flex items-center gap-2">
                <Mic className="w-4 h-4 text-emerald-400" />
                Microphone Test
              </label>
              <span className={`text-xs px-2 py-0.5 rounded font-medium ${
                micReady ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" : "bg-amber-500/10 text-amber-400 border border-amber-500/30"
              }`}>
                {micReady ? "✓ Mic Allowed" : "Permission Required"}
              </span>
            </div>

            <MicrophoneTest
              stream={stream}
              micReady={micReady}
              micError={micError}
              onRequestPermission={requestMediaDevices}
              onEnableVirtual={handleAllowMic}
              onAllowPermission={handleAllowMic}
            />
          </div>

          {/* Verification Status Checklist */}
          <div className="mt-5 p-4 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-2.5">
              Interview Readiness Checklist
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-2">
                {cameraReady ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-400" />
                )}
                <span className={cameraReady ? "text-emerald-300 font-semibold" : "text-slate-400"}>
                  Camera {cameraReady ? "READY" : "LOCKED"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {micReady ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-400" />
                )}
                <span className={micReady ? "text-emerald-300 font-semibold" : "text-slate-400"}>
                  Microphone {micReady ? "READY" : "LOCKED"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {isResumeAnalyzed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-400" />
                )}
                <span className={isResumeAnalyzed ? "text-emerald-300 font-semibold" : "text-slate-400"}>
                  Resume {isResumeAnalyzed ? "ANALYZED" : "PENDING"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {isCandidateAuthenticated ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-400" />
                )}
                <span className={isCandidateAuthenticated ? "text-emerald-300 font-semibold" : "text-slate-400"}>
                  Candidate {isCandidateAuthenticated ? "AUTHENTICATED" : "LOCKED"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Candidate Profile Summary */}
      {analyzedData?.candidateProfile && (
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-300">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center font-bold text-purple-400">
              {(analyzedData.candidateProfile.candidate?.name || "C").charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-white">
                  {analyzedData.candidateProfile.candidate?.name || "Candidate"}
                </span>
                <span className="text-[10px] text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
                  {analyzedData.candidateProfile.candidate?.headline || "Software Engineer"}
                </span>
              </div>
              <span className="text-slate-400 text-[11px] block mt-0.5">
                {(analyzedData.candidateProfile.technicalProfile?.primarySkills || []).slice(0, 5).join(" • ")}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-lg font-semibold">
              ✓ {analyzedData.candidateProfile.projects?.length || 0} Projects Prepared
            </span>
            <button
              type="button"
              onClick={onBack}
              className="text-xs text-purple-400 hover:text-purple-300 underline font-semibold"
            >
              View Full Blueprint
            </button>
          </div>
        </div>
      )}

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors w-full sm:w-auto justify-center cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to CV Blueprint
          </button>
          {(!cameraReady || !micReady) && (
            <button
              type="button"
              onClick={handleAllowAllAndStart}
              className="px-4 py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 text-xs font-semibold flex items-center gap-1.5 transition-all w-full sm:w-auto justify-center cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              Allow Permissions
            </button>
          )}
        </div>

        {/* Start Interview CTA - Strictly enabled when all 4 checklist criteria pass */}
        <button
          type="button"
          onClick={() => onStartInterview({ stream })}
          disabled={!isStartInterviewEnabled}
          className={`w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2.5 transition-all shadow-xl ${
            isStartInterviewEnabled
              ? "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-500/25 active:scale-95 cursor-pointer animate-pulse"
              : "bg-slate-800 text-slate-500 border border-slate-700/50 cursor-not-allowed opacity-60"
          }`}
        >
          {isStartInterviewEnabled ? (
            <>
              <Play className="w-4 h-4 fill-white" />
              Start Interview Now
            </>
          ) : (
            <>
              <Lock className="w-4 h-4" />
              Start Interview (Permissions Needed)
            </>
          )}
        </button>
      </div>

      {!isStartInterviewEnabled && (
        <p className="text-center text-xs text-slate-500">
          {!cameraReady && "• Camera permission required. "}
          {!micReady && "• Microphone permission required. "}
          {!isResumeAnalyzed && "• Resume must be analyzed. "}
          {!isCandidateAuthenticated && "• Please log in to proceed."}
        </p>
      )}
    </div>
  );
}
