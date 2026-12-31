import type { Locale } from '@tamasha/core';
import { useState } from 'react';
import { copy } from '../copy';
import { TWISTS, type MurubbiView } from '../engine';
import { entranceKey } from '../flow/cues';
import { TwistEntrance } from './TwistEntrance';

/** Murubbi Ashche!'s burst, short enough to leave most of the 5-second swap. */
export const ASHCHE_ENTRANCE_MS = 1000;

/**
 * Spec, "Tutorial and twist entrances": the 2-second takeover "on the TV and
 * phones" for everyone's phones. These screens never wait for a tap: the
 * explainer stays on the host's one phone, and the card's summary says what
 * the twist does.
 */
export function RoundTwist({ locale, view }: { locale: Locale; view: MurubbiView }) {
  const [done, setDone] = useState<string | null>(null);
  const key = entranceKey(view);
  const info = view.twist ? TWISTS[view.twist.id] : null;
  if (!info) return null;
  return (
    <TwistEntrance
      visible={key !== null && done !== key}
      kicker={copy.twistIncoming[locale]}
      name={info.name[locale]}
      summary={info.summary[locale]}
      explain={false}
      gotIt={copy.gotIt[locale]}
      onDone={() => setDone(key)}
      sound={info.id === 'murubbi-ashche' ? null : 'sting'}
      // The innocent swap has 5 seconds: the burst takes one, and a tap clears it sooner.
      {...(info.id === 'murubbi-ashche' ? { durationMs: ASHCHE_ENTRANCE_MS } : {})}
    />
  );
}
