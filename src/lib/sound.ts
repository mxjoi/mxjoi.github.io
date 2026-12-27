import { getSettings } from "./settings";

type Cue = "tick" | "scan" | "confirm";

const cues: Record<Cue, { from: number; to: number; seconds: number; gain: number }> = {
  tick: { from: 880, to: 880, seconds: 0.05, gain: 0.03 },
  scan: { from: 140, to: 320, seconds: 0.9, gain: 0.025 },
  confirm: { from: 520, to: 780, seconds: 0.18, gain: 0.035 },
};

let context: AudioContext | null = null;

/** Plays a short synthesised cue. Silent unless the visitor has turned sound on. */
export function playCue(cue: Cue) {
  if (typeof window === "undefined" || !getSettings().sound) return;
  // Browsers block audio before the first interaction, so skip rather than queue it.
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  try {
    context ??= new AudioContext();
    void context.resume();
    const { from, to, seconds, gain } = cues[cue];
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const volume = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(from, now);
    oscillator.frequency.exponentialRampToValueAtTime(to, now + seconds);
    volume.gain.setValueAtTime(0.0001, now);
    volume.gain.exponentialRampToValueAtTime(gain, now + 0.01);
    volume.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    oscillator.connect(volume).connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + seconds + 0.02);
  } catch {
    // Sound is optional. The interface works the same without it.
  }
}
