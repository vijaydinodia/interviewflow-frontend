"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Volume2, AlertCircle, CheckCircle2, ShieldCheck } from "lucide-react";

export default function MicrophoneTest({
  stream,
  micReady,
  micError,
  onRequestPermission,
  onEnableVirtual,
  onAllowPermission,
}) {
  const canvasRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animFrameRef = useRef(null);
  const [soundDetected, setSoundDetected] = useState(false);

  useEffect(() => {
    if (!stream || !micReady) return;

    let isSubscribed = true;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyserRef.current = analyser;

      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const renderWaveform = () => {
        if (!isSubscribed) return;
        analyser.getByteFrequencyData(dataArray);

        // Check if candidate is producing audible sound
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const avg = sum / bufferLength;
        if (avg > 8) {
          setSoundDetected(true);
        }

        const canvas = canvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext("2d");
          const width = canvas.width;
          const height = canvas.height;

          ctx.clearRect(0, 0, width, height);

          const barCount = 24;
          const barWidth = (width / barCount) - 3;
          let x = 0;

          for (let i = 0; i < barCount; i++) {
            const dataIndex = Math.floor((i / barCount) * bufferLength);
            const val = dataArray[dataIndex] || 0;
            const barHeight = Math.max(4, (val / 255) * height);

            const gradient = ctx.createLinearGradient(0, height, 0, 0);
            gradient.addColorStop(0, "rgba(16, 185, 129, 0.4)");
            gradient.addColorStop(1, "rgba(52, 211, 153, 0.95)");

            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.roundRect(x, height - barHeight, barWidth, barHeight, 3);
            ctx.fill();

            x += barWidth + 3;
          }
        }

        animFrameRef.current = requestAnimationFrame(renderWaveform);
      };

      renderWaveform();
    } catch (err) {
      console.warn("[MicrophoneTest] AudioContext error:", err);
    }

    return () => {
      isSubscribed = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (audioContextRef.current && audioContextRef.current.state !== "closed") {
        audioContextRef.current.close().catch(() => {});
      }
    };
  }, [stream, micReady]);

  const handleAllow = onAllowPermission || onEnableVirtual || onRequestPermission;

  return (
    <div className="rounded-2xl bg-slate-950 border border-slate-800 p-5 shadow-inner flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
              micReady ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-slate-800 text-slate-400"
            }`}>
              <Mic className="w-4 h-4" />
            </div>
            <div>
              <span className="text-white text-sm font-semibold block">Microphone Live Input</span>
              <span className="text-slate-400 text-xs">
                {micReady ? (soundDetected ? "Voice detected — speech clear" : "Microphone permission allowed • Speak to test") : "Awaiting microphone permission"}
              </span>
            </div>
          </div>

          {micReady && (
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Allowed • Ready
            </span>
          )}
        </div>

        {/* Live Audio Waveform Canvas */}
        <div className="relative h-24 w-full rounded-xl bg-slate-900/80 border border-slate-800/80 overflow-hidden flex items-center justify-center p-2">
          {micReady ? (
            <canvas
              ref={canvasRef}
              width={360}
              height={70}
              className="w-full h-full"
            />
          ) : micError ? (
            <div className="text-center p-2">
              <span className="text-xs text-slate-300 block mb-2">
                {micError.includes("detected")
                  ? "No physical microphone detected. Click below to grant permission with simulated audio input."
                  : micError}
              </span>
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handleAllow}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-xs text-white font-bold shadow-md flex items-center gap-1.5 transition-all transform active:scale-95 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Allow Microphone Permission
                </button>
                {onRequestPermission && (
                  <button
                    type="button"
                    onClick={onRequestPermission}
                    className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 transition-colors"
                  >
                    Retry Hardware
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center">
              <p className="text-xs text-slate-400 mb-2">Microphone permission required for speech answers</p>
              <button
                type="button"
                onClick={handleAllow}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-xs text-white font-bold shadow-md flex items-center gap-1.5 mx-auto transition-all transform active:scale-95 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                Allow Microphone Permission
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
        <span className="flex items-center gap-1">
          <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
          Real-time silence detection enabled (2.8s)
        </span>
        <span className={soundDetected ? "text-emerald-400 font-semibold" : "text-slate-500"}>
          {soundDetected ? "✓ Sound input verified" : "Say 'Hello' or speak"}
        </span>
      </div>
    </div>
  );
}
