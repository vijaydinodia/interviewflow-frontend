"use client";

import { useEffect, useRef } from "react";
import { Video, VideoOff, CheckCircle2, AlertCircle, ShieldCheck } from "lucide-react";

export default function CameraPreview({
  stream,
  cameraReady,
  cameraError,
  onRequestPermission,
  onEnableVirtual,
  onAllowPermission,
}) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const handleAllow = onAllowPermission || onEnableVirtual || onRequestPermission;

  return (
    <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 shadow-inner aspect-video flex items-center justify-center">
      {cameraReady && stream ? (
        <>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover -scale-x-100"
          />
          {/* Active Overlay Badge */}
          <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-full border border-emerald-500/40 flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            Camera Permission Allowed • Active (Live)
          </div>
        </>
      ) : cameraError ? (
        <div className="p-6 text-center max-w-sm">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto mb-3">
            <VideoOff className="w-6 h-6" />
          </div>
          <p className="text-white font-semibold text-sm">Camera Permission Needed</p>
          <p className="text-slate-300 text-xs mt-1 leading-relaxed">
            {cameraError.includes("detected")
              ? "No physical webcam detected on this machine. Click below to grant camera permission using the live virtual stream."
              : cameraError}
          </p>
          <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleAllow}
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-1.5 transition-all transform active:scale-95 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              Allow Camera Permission
            </button>
            {onRequestPermission && (
              <button
                type="button"
                onClick={onRequestPermission}
                className="w-full sm:w-auto px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
              >
                Retry Hardware
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="p-6 text-center max-w-sm">
          <div className="w-12 h-12 rounded-2xl bg-slate-800/80 border border-slate-700 text-emerald-400 flex items-center justify-center mx-auto mb-3">
            <Video className="w-6 h-6 animate-pulse" />
          </div>
          <p className="text-slate-200 font-semibold text-sm">Camera Permission Required</p>
          <p className="text-slate-400 text-xs mt-1">
            Allow camera permission to enable your video feed for Sarah Jenkins
          </p>
          <div className="mt-4">
            <button
              type="button"
              onClick={handleAllow}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-1.5 mx-auto transition-all transform active:scale-95 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              Allow Camera Permission
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
