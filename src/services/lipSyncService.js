/**
 * Lip-Sync Analysis & Viseme Mapping Engine
 * Translates speech timing, phonemes, and audio amplitude into organic facial articulation
 */

// Viseme definitions with jaw drop, mouth width, and shape classification
export const VISEME_MAP = {
  // Wide open vowels: A, E, I, AY, OY
  AA: { open: 0.85, width: 1.15, pucker: 0.0, type: "open" },
  AE: { open: 0.80, width: 1.20, pucker: 0.0, type: "open" },
  AH: { open: 0.70, width: 1.05, pucker: 0.0, type: "open" },
  EY: { open: 0.65, width: 1.25, pucker: 0.0, type: "wide" },
  IH: { open: 0.55, width: 1.20, pucker: 0.0, type: "wide" },
  IY: { open: 0.45, width: 1.30, pucker: 0.0, type: "wide" },

  // Rounded vowels: O, U, W, OW, AW
  AO: { open: 0.75, width: 0.80, pucker: 0.6, type: "round" },
  OW: { open: 0.65, width: 0.75, pucker: 0.8, type: "round" },
  UW: { open: 0.45, width: 0.65, pucker: 0.9, type: "round" },
  UH: { open: 0.50, width: 0.80, pucker: 0.5, type: "round" },
  W:  { open: 0.35, width: 0.70, pucker: 0.9, type: "round" },

  // Bilabial consonants (complete lip closure): M, B, P
  M:  { open: 0.02, width: 0.95, pucker: 0.0, type: "closed" },
  B:  { open: 0.02, width: 0.95, pucker: 0.0, type: "closed" },
  P:  { open: 0.02, width: 0.95, pucker: 0.0, type: "closed" },

  // Labiodental: F, V (lower lip against upper teeth)
  F:  { open: 0.20, width: 1.05, pucker: 0.0, type: "narrow" },
  V:  { open: 0.20, width: 1.05, pucker: 0.0, type: "narrow" },

  // Dental / Alveolar / Lingual: T, D, S, Z, TH, SH, CH, J
  TH: { open: 0.30, width: 1.05, pucker: 0.0, type: "dental" },
  S:  { open: 0.25, width: 1.15, pucker: 0.0, type: "dental" },
  Z:  { open: 0.25, width: 1.15, pucker: 0.0, type: "dental" },
  T:  { open: 0.35, width: 1.05, pucker: 0.0, type: "mid" },
  D:  { open: 0.35, width: 1.05, pucker: 0.0, type: "mid" },
  N:  { open: 0.30, width: 1.05, pucker: 0.0, type: "mid" },
  L:  { open: 0.40, width: 1.05, pucker: 0.0, type: "mid" },
  R:  { open: 0.40, width: 0.90, pucker: 0.3, type: "mid" },

  // Velar / Palatal: K, G, NG, Y
  K:  { open: 0.40, width: 1.05, pucker: 0.0, type: "mid" },
  G:  { open: 0.40, width: 1.05, pucker: 0.0, type: "mid" },
  Y:  { open: 0.35, width: 1.15, pucker: 0.0, type: "wide" },

  // Rest / Idle
  SIL: { open: 0.0, width: 1.0, pucker: 0.0, type: "idle" },
};

/**
 * Determine the closest viseme from a character or syllable prefix
 */
export function getVisemeFromChar(char) {
  if (!char) return VISEME_MAP.SIL;
  const c = char.toLowerCase();

  // Vowels
  if (c === "a") return VISEME_MAP.AA;
  if (c === "e") return VISEME_MAP.EY;
  if (c === "i") return VISEME_MAP.IY;
  if (c === "o") return VISEME_MAP.OW;
  if (c === "u") return VISEME_MAP.UW;

  // Bilabials
  if (["m", "b", "p"].includes(c)) return VISEME_MAP.M;

  // Labiodental
  if (["f", "v"].includes(c)) return VISEME_MAP.F;

  // Round consonants
  if (["w"].includes(c)) return VISEME_MAP.W;

  // Sibilants & Dentals
  if (["s", "z", "c"].includes(c)) return VISEME_MAP.S;
  if (["t", "d", "n", "l"].includes(c)) return VISEME_MAP.T;
  if (["k", "g", "q"].includes(c)) return VISEME_MAP.K;
  if (["r"].includes(c)) return VISEME_MAP.R;

  return { open: 0.30, width: 1.0, pucker: 0.0, type: "mid" };
}

/**
 * Extract root-mean-square amplitude from an AnalyserNode
 */
export function getAudioAmplitude(analyser) {
  if (!analyser) return 0;
  const data = new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(data);

  let sum = 0;
  for (let i = 0; i < data.length; i++) {
    sum += data[i] * data[i];
  }
  const rms = Math.sqrt(sum / data.length);
  return Math.min(1.0, rms / 128); // Normalized 0..1
}
