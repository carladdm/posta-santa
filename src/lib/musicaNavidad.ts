"use client";

type NotaEvento = {
  freq: number;
  harmony?: number;
  startBeats: number;
  durationBeats: number;
  bell?: boolean;
};

const NOTE_FREQ: Record<string, number> = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  C3: 130.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
};

// Arreglo estilo cajita de música: "Jingle Bells" (estribillo) + cierre festivo
const MELODIA_NAVIDAD: NotaEvento[] = [
  // Compás 1: E5 E5 E5
  { freq: NOTE_FREQ.E5, harmony: NOTE_FREQ.C4, startBeats: 0, durationBeats: 0.9, bell: true },
  { freq: NOTE_FREQ.E5, startBeats: 1, durationBeats: 0.9 },
  { freq: NOTE_FREQ.E5, startBeats: 2, durationBeats: 1.8, bell: true },
  // Compás 2: E5 E5 E5
  { freq: NOTE_FREQ.E5, harmony: NOTE_FREQ.G4, startBeats: 4, durationBeats: 0.9, bell: true },
  { freq: NOTE_FREQ.E5, startBeats: 5, durationBeats: 0.9 },
  { freq: NOTE_FREQ.E5, startBeats: 6, durationBeats: 1.8, bell: true },
  // Compás 3: E5 G5 C5 D5 E5
  { freq: NOTE_FREQ.E5, harmony: NOTE_FREQ.C4, startBeats: 8, durationBeats: 0.9, bell: true },
  { freq: NOTE_FREQ.G5, startBeats: 9, durationBeats: 0.9 },
  { freq: NOTE_FREQ.C5, harmony: NOTE_FREQ.E4, startBeats: 10, durationBeats: 1.4, bell: true },
  { freq: NOTE_FREQ.D5, startBeats: 11.5, durationBeats: 0.45 },
  { freq: NOTE_FREQ.E5, harmony: NOTE_FREQ.C4, startBeats: 12, durationBeats: 3.5, bell: true },

  // Compás 5: F5 F5 F5 F5
  { freq: NOTE_FREQ.F5, harmony: NOTE_FREQ.F4, startBeats: 16, durationBeats: 0.9, bell: true },
  { freq: NOTE_FREQ.F5, startBeats: 17, durationBeats: 0.9 },
  { freq: NOTE_FREQ.F5, startBeats: 18, durationBeats: 1.35, bell: true },
  { freq: NOTE_FREQ.F5, startBeats: 19.5, durationBeats: 0.45 },
  // Compás 6: F5 E5 E5 E5 E5
  { freq: NOTE_FREQ.F5, harmony: NOTE_FREQ.C4, startBeats: 20, durationBeats: 0.9, bell: true },
  { freq: NOTE_FREQ.E5, startBeats: 21, durationBeats: 0.9 },
  { freq: NOTE_FREQ.E5, startBeats: 22, durationBeats: 0.9, bell: true },
  { freq: NOTE_FREQ.E5, startBeats: 23, durationBeats: 0.45 },
  { freq: NOTE_FREQ.E5, startBeats: 23.5, durationBeats: 0.45 },
  // Compás 7: E5 D5 D5 E5 D5 G5
  { freq: NOTE_FREQ.E5, harmony: NOTE_FREQ.G4, startBeats: 24, durationBeats: 0.9, bell: true },
  { freq: NOTE_FREQ.D5, startBeats: 25, durationBeats: 0.9 },
  { freq: NOTE_FREQ.D5, startBeats: 26, durationBeats: 0.9, bell: true },
  { freq: NOTE_FREQ.E5, startBeats: 27, durationBeats: 0.9 },
  { freq: NOTE_FREQ.D5, harmony: NOTE_FREQ.G4, startBeats: 28, durationBeats: 1.8, bell: true },
  { freq: NOTE_FREQ.G5, harmony: NOTE_FREQ.B4, startBeats: 30, durationBeats: 1.8, bell: true },

  // Frase final: E5 E5 E5 | E5 G5 C5 D5 C5
  { freq: NOTE_FREQ.E5, harmony: NOTE_FREQ.C4, startBeats: 32, durationBeats: 0.9, bell: true },
  { freq: NOTE_FREQ.E5, startBeats: 33, durationBeats: 0.9 },
  { freq: NOTE_FREQ.E5, startBeats: 34, durationBeats: 1.8, bell: true },
  { freq: NOTE_FREQ.E5, harmony: NOTE_FREQ.C4, startBeats: 36, durationBeats: 0.9, bell: true },
  { freq: NOTE_FREQ.G5, startBeats: 37, durationBeats: 0.9 },
  { freq: NOTE_FREQ.C5, harmony: NOTE_FREQ.E4, startBeats: 38, durationBeats: 1.4, bell: true },
  { freq: NOTE_FREQ.D5, startBeats: 39.5, durationBeats: 0.45 },
  { freq: NOTE_FREQ.C5, harmony: NOTE_FREQ.G4, startBeats: 40, durationBeats: 3.6, bell: true },
];

const TEMPO_BPM = 132;
const BEAT_SECONDS = 60 / TEMPO_BPM;
const TOTAL_DURATION_MS = Math.ceil(44 * BEAT_SECONDS * 1000);

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let activeNodes: AudioNode[] = [];
let endTimer: number | null = null;
let playing = false;
let muted = false;
let stateListener: ((isPlaying: boolean) => void) | null = null;

function ensureAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;

  if (!audioCtx) {
    audioCtx = new Ctx();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = muted ? 0 : 0.35;
    masterGain.connect(audioCtx.destination);
  }

  return audioCtx;
}

export function unlockSantaAudio(): void {
  const ctx = ensureAudioContext();
  if (ctx && ctx.state === "suspended") {
    void ctx.resume();
  }
}

function scheduleMusicBoxNote(
  ctx: AudioContext,
  dest: AudioNode,
  freq: number,
  startTime: number,
  durationSec: number,
  volume: number
) {
  const osc = ctx.createOscillator();
  const overtone = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, startTime);

  overtone.type = "triangle";
  overtone.frequency.setValueAtTime(freq * 2, startTime);

  const overtoneGain = ctx.createGain();
  overtoneGain.gain.setValueAtTime(0.18, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    startTime + Math.max(durationSec, 0.25)
  );

  osc.connect(gain);
  overtone.connect(overtoneGain);
  overtoneGain.connect(gain);
  gain.connect(dest);

  osc.start(startTime);
  overtone.start(startTime);
  const stopTime = startTime + Math.max(durationSec, 0.25) + 0.05;
  osc.stop(stopTime);
  overtone.stop(stopTime);

  activeNodes.push(osc, overtone, gain, overtoneGain);
}

function scheduleSleighBell(
  ctx: AudioContext,
  dest: AudioNode,
  startTime: number
) {
  const bellFreqs = [2637.02, 3135.96, 3520.0];
  for (const freq of bellFreqs) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.025, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.18);

    osc.connect(gain);
    gain.connect(dest);

    osc.start(startTime);
    osc.stop(startTime + 0.2);
    activeNodes.push(osc, gain);
  }
}

export function stopSantaCarol(): void {
  if (endTimer !== null && typeof window !== "undefined") {
    window.clearTimeout(endTimer);
    endTimer = null;
  }

  for (const node of activeNodes) {
    try {
      if ("stop" in node && typeof (node as OscillatorNode).stop === "function") {
        (node as OscillatorNode).stop();
      }
      node.disconnect();
    } catch {
      // Ignorar nodos ya detenidos
    }
  }
  activeNodes = [];

  if (playing) {
    playing = false;
    stateListener?.(false);
  }
}

export function playSantaCarol(
  onStateChange?: (isPlaying: boolean) => void
): boolean {
  if (onStateChange) {
    stateListener = onStateChange;
  }

  const ctx = ensureAudioContext();
  if (!ctx || !masterGain) return false;

  if (ctx.state === "suspended") {
    void ctx.resume();
  }

  stopSantaCarol();

  const now = ctx.currentTime + 0.06;
  for (const evento of MELODIA_NAVIDAD) {
    const startTime = now + evento.startBeats * BEAT_SECONDS;
    const durationSec = evento.durationBeats * BEAT_SECONDS;

    scheduleMusicBoxNote(ctx, masterGain, evento.freq, startTime, durationSec, 0.34);

    if (evento.harmony) {
      scheduleMusicBoxNote(
        ctx,
        masterGain,
        evento.harmony,
        startTime,
        durationSec * 1.15,
        0.14
      );
    }

    if (evento.bell) {
      scheduleSleighBell(ctx, masterGain, startTime);
    }
  }

  playing = true;
  stateListener?.(true);

  if (typeof window !== "undefined") {
    endTimer = window.setTimeout(() => {
      stopSantaCarol();
    }, TOTAL_DURATION_MS);
  }

  return true;
}

export function setSantaMusicMuted(nextMuted: boolean): void {
  muted = nextMuted;
  if (masterGain && audioCtx) {
    masterGain.gain.setTargetAtTime(
      nextMuted ? 0 : 0.35,
      audioCtx.currentTime,
      0.03
    );
  }
}

export function isSantaMusicMuted(): boolean {
  return muted;
}

export function isSantaMusicPlaying(): boolean {
  return playing;
}
