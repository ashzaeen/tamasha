import type { GameScreenProps } from '@tamasha/core';
import { useEffect, useState } from 'react';
import { newGame, type HostGame } from './flow/game';
import { rememberGroup } from './flow/memory';
import { draftPlayers, draftSettings, EMPTY_DRAFT, filledNames, type SetupDraft } from './flow/setup';
import { useMemory } from './flow/useMemory';
import { OnePhoneGame } from './one-phone/OnePhoneGame';
import { SetupScreen } from './screens/SetupScreen';
import { Tutorial } from './screens/Tutorial';

/**
 * Murubbi Shune Felbe root screen. The game owns its navigation: setup (with
 * the tutorial the first time), then the game, then back to setup with the
 * same table for another one.
 */
export function MurubbiScreen({ locale, onExit }: GameScreenProps) {
  const { memory, loaded, update } = useMemory();
  const [draft, setDraft] = useState<SetupDraft>(EMPTY_DRAFT);
  const [game, setGame] = useState<HostGame | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tutorial, setTutorial] = useState<'off' | 'before-start' | 'browse'>('off');

  // Custom cards made on this phone come back for the next game.
  useEffect(() => {
    if (loaded) setDraft((d) => ({ ...d, customPrompts: memory.customPrompts, customAnswers: memory.customAnswers }));
    // Only once, when the memory has loaded.
  }, [loaded]);

  const start = () => {
    try {
      const settings = draftSettings(draft);
      const players = draftPlayers(draft);
      // The seed only needs to differ between games; the engine never reads the clock itself.
      const seed = (Date.now() ^ (Math.random() * 0xffffffff)) >>> 0;
      setGame(newGame(settings, players, seed, Date.now()));
      setError(null);
      update((m) => ({
        ...rememberGroup(m, filledNames(draft)),
        customPrompts: draft.customPrompts,
        customAnswers: draft.customAnswers,
      }));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  if (tutorial !== 'off') {
    return (
      <Tutorial
        locale={locale}
        onDone={() => {
          update((m) => ({ ...m, tutorialSeen: true }));
          const thenStart = tutorial === 'before-start';
          setTutorial('off');
          if (thenStart) start();
        }}
      />
    );
  }

  if (game) {
    return (
      <OnePhoneGame
        key={game.seed}
        locale={locale}
        initial={game}
        // Spec, "Cards and decks": the deck language is chosen again before every game.
        onPlayAgain={() => {
          setDraft({ ...draft, deckLanguage: null });
          setGame(null);
        }}
        onExit={onExit}
        twistsSeen={memory.twistsSeen}
        onTwistSeen={(id) => update((m) => (m.twistsSeen.includes(id) ? m : { ...m, twistsSeen: [...m.twistsSeen, id] }))}
      />
    );
  }
  return (
    <SetupScreen
      locale={locale}
      draft={draft}
      memory={memory}
      onMemory={update}
      onChange={setDraft}
      onStart={() => (memory.tutorialSeen ? start() : setTutorial('before-start'))}
      onHowToPlay={() => setTutorial('browse')}
      onExit={onExit}
      error={error}
    />
  );
}
