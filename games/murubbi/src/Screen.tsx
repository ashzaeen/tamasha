import type { GameScreenProps } from '@tamasha/core';
import { useState } from 'react';
import { newGame, type HostGame } from './flow/game';
import { draftPlayers, draftSettings, EMPTY_DRAFT, type SetupDraft } from './flow/setup';
import { OnePhoneGame } from './one-phone/OnePhoneGame';
import { SetupScreen } from './screens/SetupScreen';

/**
 * Murubbi Shune Felbe root screen. The game owns its navigation: setup, then
 * the game, then back to setup with the same table for another one.
 */
export function MurubbiScreen({ locale, onExit }: GameScreenProps) {
  const [draft, setDraft] = useState<SetupDraft>(EMPTY_DRAFT);
  const [game, setGame] = useState<HostGame | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [games, setGames] = useState(0);

  const start = () => {
    try {
      // The seed only needs to differ between games; the engine never reads the clock itself.
      const seed = (Date.now() ^ (games * 0x9e3779b1)) >>> 0;
      setGame(newGame(draftSettings(draft), draftPlayers(draft), seed, Date.now()));
      setGames((n) => n + 1);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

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
      />
    );
  }
  return <SetupScreen locale={locale} draft={draft} onChange={setDraft} onStart={start} onExit={onExit} error={error} />;
}
