import { playSound } from '@tamasha/ui';
import { useEffect, useRef } from 'react';
import type { MurubbiView } from '../engine';
import { cueFor, type CueScope } from '../flow/cues';

/** Plays the game's sounds as this screen's view changes (DECISIONS #36). Pass `null` while nothing is on screen. */
export function useCues(view: MurubbiView | null, scope: CueScope): void {
  const prev = useRef<MurubbiView | null>(null);
  useEffect(() => {
    if (!view) {
      prev.current = null;
      return;
    }
    const cue = cueFor(prev.current, view, scope);
    prev.current = view;
    if (cue) playSound(cue);
  }, [view, scope]);
}
