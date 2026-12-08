/**
 * Professional Female Text-To-Speech (TTS) Service
 * Provides natural, calm, corporate technical interviewer voice selection with phoneme timing
 */

let cachedVoices = [];
let lockedFemaleVoice = null;

const MALE_VOICE_KEYWORDS = [
  "david",
  "mark",
  "george",
  "daniel",
  "guy",
  "ryan",
  "christopher",
  "eric",
  "roger",
  "steffan",
  "andrew",
  "brian",
  "william",
  "james",
  "thomas",
  "male",
  "man",
];

function isLikelyMaleVoice(voice) {
  const name = (voice?.name || "").toLowerCase();
  return MALE_VOICE_KEYWORDS.some((kw) => name.includes(kw));
}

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
 * Wait briefly for browser speechSynthesis voices to load so the first utterance
 * never falls back to a different default voice.
 */
export function ensureVoicesLoaded(timeoutMs = 500) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return Promise.resolve([]);
  }

  const existing = getAvailableVoices();
  if (existing.length > 0) {
    return Promise.resolve(existing);
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener?.("voiceschanged", onVoicesChanged);
      resolve(getAvailableVoices());
    };
    const onVoicesChanged = () => finish();

    window.speechSynthesis.addEventListener?.("voiceschanged", onVoicesChanged);
    setTimeout(finish, timeoutMs);
  });
}

/**
 * Select and lock a single soft-toned female voice for the entire session
 */
export function getBestFemaleInterviewerVoice() {
  const voices = getAvailableVoices();
  if (!voices || voices.length === 0) return lockedFemaleVoice;

  // Return the locked single voice if it is still available
  if (lockedFemaleVoice) {
    const stillExists = voices.find((v) => v.name === lockedFemaleVoice.name);
    if (stillExists) return stillExists;
  }

  // 1. Preferred Natural Soft-Toned Female Voices
  const preferredVoiceNames = [
    "Microsoft Jenny (Natural)",
    "Microsoft Jenny Online (Natural)",
    "Microsoft Aria (Natural)",
    "Microsoft Aria Online (Natural)",
    "Microsoft Ava (Natural)",
    "Microsoft Emma (Natural)",
    "Microsoft Sonia (Natural)",
    "Microsoft Libby (Natural)",
    "Google UK English Female",
    "Samantha",
    "Karen",
    "Moira",
    "Tessa",
    "Victoria",
    "Microsoft Zira",
    "Microsoft Hazel",
    "Google US English",
  ];

  for (const name of preferredVoiceNames) {
    const match = voices.find(
      (v) => v.name.toLowerCase().includes(name.toLowerCase()) && !isLikelyMaleVoice(v)
    );
    if (match) {
      lockedFemaleVoice = match;
      return lockedFemaleVoice;
    }
  }

  // 2. Any English voice tagged as female (excluding male names)
  const anyFemale = voices.find(
    (v) =>
      v.lang.startsWith("en") &&
      !isLikelyMaleVoice(v) &&
      (v.name.toLowerCase().includes("female") ||
        v.name.toLowerCase().includes("woman") ||
        v.name.toLowerCase().includes("girl") ||
        v.name.toLowerCase().includes("jenny") ||
        v.name.toLowerCase().includes("aria") ||
        v.name.toLowerCase().includes("samantha") ||
        v.name.toLowerCase().includes("zira"))
  );
  if (anyFemale) {
    lockedFemaleVoice = anyFemale;
    return lockedFemaleVoice;
  }

  // 3. Fallback to any non-male English voice
  const nonMaleEnglish = voices.find((v) => v.lang.startsWith("en") && !isLikelyMaleVoice(v));
  lockedFemaleVoice = nonMaleEnglish || voices.find((v) => v.lang.startsWith("en")) || voices[0] || null;
  return lockedFemaleVoice;
}

/**
 * Generate speech and trigger callbacks on speech boundaries and completion
 */
export async function speakText({
  text,
  rate = 0.92,   // Calm, gentle speaking pace
  pitch = 1.08,  // Soft, warm girl voice pitch
  volume = 0.85, // Soft tone volume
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
    await ensureVoicesLoaded();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = volume;
    utterance.lang = "en-US";

    const voice = getBestFemaleInterviewerVoice();
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang || "en-US";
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
