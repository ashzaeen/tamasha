import type { LocalizedText } from '@tamasha/core';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';
import { cycle, greetingSlot, nextCutDelay, nextSeason, POWER, seasonForMonth, SHELF_SETS, type Season } from './logic';
import { eventLines, greetings, shopLines, tapLines, type TapKey } from './strings';

/**
 * Everything that changes on home while it sits there: load-shedding cuts and
 * returns, what the bubble says, the season and the shelf set. Timers only
 * schedule events; every visual change animates on the UI thread.
 */
export function useHomeScene(active: boolean) {
  const reduced = useReducedMotion();
  const [power, setPower] = useState(true);
  const [cheer, setCheer] = useState(0);
  const [line, setLine] = useState<LocalizedText | null>(null);
  const [hour, setHour] = useState(() => new Date().getHours());
  const [season, setSeason] = useState<Season>(() => seasonForMonth(new Date().getMonth()));
  const [shelfSet, setShelfSet] = useState(0);
  const [shopTaps, setShopTaps] = useState(0);
  const taps = useRef<Partial<Record<TapKey, number>>>({});

  // Refresh the greeting's time of day whenever home comes back into view.
  useEffect(() => {
    if (active) setHour(new Date().getHours());
  }, [active]);

  // Load-shedding: lights on 14-30 s, then 5 s dark, then the cheer. Never under reduced motion.
  useEffect(() => {
    if (!active || reduced) {
      if (!power) setPower(true);
      return;
    }
    const id = setTimeout(
      () => {
        if (power) {
          setPower(false);
          setLine(eventLines.powerCut);
        } else {
          setPower(true);
          setCheer((n) => n + 1);
          setLine(eventLines.powerBack);
        }
      },
      power ? nextCutDelay(Math.random()) : POWER.dark,
    );
    return () => clearTimeout(id);
  }, [active, reduced, power]);

  const say = useCallback((key: TapKey) => {
    const n = taps.current[key] ?? 0;
    taps.current[key] = n + 1;
    setLine(cycle(tapLines[key], n));
  }, []);

  const tapShop = useCallback(() => setShopTaps((n) => n + 1), []);

  const swapShelf = useCallback(() => {
    setShelfSet((i) => (i + 1) % SHELF_SETS.length);
    setLine(eventLines.shelfSwap);
  }, []);

  const previewSeason = useCallback(() => setSeason((s) => nextSeason(s)), []);

  const greeting = greetings[greetingSlot(hour)];

  return {
    power,
    /** Goes up by one each time the current returns: the confetti key. */
    cheer,
    line: line ?? greeting,
    setLine,
    season,
    previewSeason,
    shelf: SHELF_SETS[shelfSet] ?? SHELF_SETS[0]!,
    swapShelf,
    shopLine: shopTaps === 0 ? shopLines.idle : cycle(shopLines.tapped, shopTaps - 1),
    tapShop,
    say,
  };
}
