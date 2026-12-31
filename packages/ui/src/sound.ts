/**
 * The one shared sound helper (DECISIONS #36): both games play sounds through
 * `playSound`, never their own copy. Sounds are never the only signal, and a
 * missing or blocked player (silent phone, browser autoplay rules) just does
 * nothing: every call is fire-and-forget.
 */
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

/* eslint-disable @typescript-eslint/no-require-imports */
const SOURCES = {
  'time-up': require('../assets/sounds/time-up.wav'),
  gong: require('../assets/sounds/gong.wav'),
  morning: require('../assets/sounds/morning.wav'),
  drumroll: require('../assets/sounds/drumroll.wav'),
  sting: require('../assets/sounds/sting.wav'),
  crow: require('../assets/sounds/crow.wav'),
  whoosh: require('../assets/sounds/whoosh.wav'),
  'night-ambient': require('../assets/sounds/night-ambient.wav'),
  clap: require('../assets/sounds/clap.wav'),
  laugh: require('../assets/sounds/laugh.wav'),
  gasp: require('../assets/sounds/gasp.wav'),
  boo: require('../assets/sounds/boo.wav'),
  fire: require('../assets/sounds/fire.wav'),
  sob: require('../assets/sounds/sob.wav'),
  cough: require('../assets/sounds/cough.wav'),
} as const;
/* eslint-enable @typescript-eslint/no-require-imports */

/** Every bundled sound. Licences: packages/ui/assets/sounds/LICENCE.md. */
export type SoundId = keyof typeof SOURCES;
export const SOUND_IDS = Object.keys(SOURCES) as SoundId[];

export interface PlaySoundOptions {
  /** Repeat until stopped (ambient tracks). */
  readonly loop?: boolean;
  /** 0 to 1. Default 1. */
  readonly volume?: number;
}

/** A playing sound. `stop` is safe to call more than once. */
export interface SoundHandle {
  stop(): void;
}

const NOOP: SoundHandle = { stop: () => {} };
let enabled = true;
let modeSet = false;

/** Turn every sound off app-wide (for a Settings switch); stops nothing already playing. */
export function setSoundsEnabled(on: boolean) {
  enabled = on;
}

export function soundsEnabled(): boolean {
  return enabled;
}

/** Play a bundled sound. Returns a handle to stop it early (needed for loops). */
export function playSound(id: SoundId, options: PlaySoundOptions = {}): SoundHandle {
  if (!enabled) return NOOP;
  try {
    if (!modeSet) {
      modeSet = true;
      // Party games are played with the ringer off as often as on.
      setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
    }
    const player: AudioPlayer = createAudioPlayer(SOURCES[id]);
    player.loop = options.loop ?? false;
    player.volume = Math.max(0, Math.min(1, options.volume ?? 1));
    let done = false;
    const release = () => {
      if (done) return;
      done = true;
      sub?.remove();
      try {
        player.pause();
        player.remove();
      } catch {
        // Already released.
      }
    };
    const sub = options.loop
      ? undefined
      : player.addListener('playbackStatusUpdate', (s) => {
          if (s.didJustFinish) release();
        });
    player.play();
    return { stop: release };
  } catch {
    return NOOP;
  }
}
