/**
 * Professional Female Text-To-Speech (TTS) Service
 * Provides natural, calm, corporate technical interviewer voice selection with phoneme timing
 */

let cachedVoices = [];

/**
 * Fetch and filter available speech synthesis voices with priority on professional female voices
 */
export function getAvailableVoices() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return [];
  }

  const voices = window.speechSynthesis.getVoices() || [];
  if (voices.length > 0) {
    cachedVoices = voices;
  }
  return cachedVoices;
}

/**
 * Select the highest-quality professional female voice available in the client's browser
 */
export function getBestFemaleInterviewerVoice() {
  const voices = getAvailableVoices();
  if (!voices || voices.length === 0) return null;

  // 1. Preferred Natural High-Def Female Voices
  const preferredVoiceNames = [
    "Microsoft Jenny (Natural) - English (United States)",
    "Microsoft Aria (Natural) - English (United States)",
    "Microsoft Jenny Online (Natural) - English (United States)",
    "Microsoft Aria Online (Natural) - English (United States)",
    "Google UK English Female",
    "Google US English",
    "Samantha",
    "Karen",
    "Moira",
    "Tessa",
    "Victoria",
    "Microsoft Zira - English (United States)",
    "Microsoft Zira Desktop - English (United States)",
  ];

  for (const name of preferredVoiceNames) {
    const match = voices.find((v) => v.name.toLowerCase().includes(name.toLowerCase()));
    if (match) return match;
  }

  // 2. Any English voice tagged as female
  const anyFemale = voices.find(
    (v) =>
      v.lang.startsWith("en") &&
      (v.name.toLowerCase().includes("female") ||
        v.name.toLowerCase().includes("woman") ||
        v.name.toLowerCase().includes("jenny") ||
        v.name.toLowerCase().includes("aria") ||
        v.name.toLowerCase().includes("samantha") ||
        v.name.toLowerCase().includes("zira"))
  );
  if (anyFemale) return anyFemale;

  // 3. Fallback to any natural or standard English voice
  const fallback = voices.find((v) => v.lang.startsWith("en"));
  return fallback || voices[0] || null;
}

/**
 * Generate speech and trigger callbacks on speech boundaries and completion
 */
export function speakText({
  text,
  rate = 0.95,
  pitch = 1.05, // Subtle professional female pitch
  onBoundary = null,
  onStart = null,
  onEnd = null,
  onError = null,
}) {
  if (!text || typeof window === "undefined" || !("speechSynthesis" in window)) {
    if (onEnd) onEnd();
    return null;
  }

  try {
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.lang = "en-US";

    const voice = getBestFemaleInterviewerVoice();
    if (voice) {
      utterance.voice = voice;
    }

    if (onBoundary) {
      utterance.onboundary = (event) => {
        onBoundary({
          charIndex: event.charIndex,
          charLength: event.charLength,
          name: event.name,
          elapsedTime: event.elapsedTime,
        });
      };
    }

    if (onStart) utterance.onstart = onStart;
    if (onEnd) utterance.onend = onEnd;
    if (onError) utterance.onerror = onError;

    window.speechSynthesis.speak(utterance);
    return utterance;
  } catch (err) {
    console.warn("[ttsService] Speech synthesis failed:", err);
    if (onError) onError(err);
    if (onEnd) onEnd();
    return null;
  }
}

/**
 * Cancel active speech synthesis immediately
 */
export function cancelSpeech() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {}
  }
}
