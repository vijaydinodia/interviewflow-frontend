"use client";

import React, { useEffect, useRef } from "react";

/**
 * AudioWaveform
 * Renders dynamic, responsive audio visualizer bars based on live Web Audio API or simulated speech pulses
 */
export default function AudioWaveform({
  analyser = null,
  isActive = false,
  isCandidate = false,
  barCount = 24,
  height = 36,
  color = "cyan", // "cyan" | "purple" | "emerald"
}) {
  const canvasRef = useRef(null);
  const animationFrameRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let dataArray = null;
    if (analyser) {
      try {
        analyser.fftSize = 64;
        const bufferLength = analyser.frequencyBinCount;
        dataArray = new Uint8Array(bufferLength);
      } catch {
        dataArray = null;
      }
    }

    let phase = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const width = canvas.width;
      const ch = canvas.height;
      const barWidth = Math.max(2, (width / barCount) - 3);

      if (isActive && analyser && dataArray) {
        analyser.getByteFrequencyData(dataArray);
      }

      for (let i = 0; i < barCount; i++) {
        let barHeight = 4;

        if (isActive) {
          if (analyser && dataArray) {
            const dataIdx = Math.floor((i / barCount) * dataArray.length);
            const rawVal = dataArray[dataIdx] || 0;
            barHeight = Math.max(4, (rawVal / 255) * (ch - 4));
          } else {
            // Rhythmic dynamic pulse wave when audio is playing or candidate is speaking
            const wave = Math.sin(phase + i * 0.45) * 0.5 + 0.5;
            const variance = Math.cos(phase * 1.5 + i * 0.2) * 0.3 + 0.7;
            barHeight = Math.max(4, wave * variance * (ch - 6));
          }
        }

        const x = i * (barWidth + 3);
        const y = (ch - barHeight) / 2;

        // Gradient based on role/color theme
        const gradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
        if (color === "purple") {
          gradient.addColorStop(0, "#C084FC");
          gradient.addColorStop(1, "#7C3AED");
        } else if (color === "emerald") {
          gradient.addColorStop(0, "#34D399");
          gradient.addColorStop(1, "#059669");
        } else {
          gradient.addColorStop(0, "#38BDF8");
          gradient.addColorStop(1, "#0284C7");
        }

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, 2);
        ctx.fill();
      }

      phase += 0.12;
      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [analyser, isActive, isCandidate, barCount, color]);

  return (
    <canvas
      ref={canvasRef}
      width={barCount * 8}
      height={height}
      className="w-full max-w-[220px] h-[32px] sm:h-[36px] block opacity-95 transition-opacity"
    />
  );
}
