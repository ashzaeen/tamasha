import type { GameScreenProps, PlayerId } from '@tamasha/core';
import { deletePhoto } from '@tamasha/ui';
import { useEffect, useRef, useState } from 'react';
import { apply, newGame, type HostGame } from './flow/game';
import { rememberAvatars, rememberGroup } from './flow/memory';
import type { MurubbiSettings } from './engine';
import { cleanName, draftAvatars, draftPlayers, draftSettings, EMPTY_DRAFT, filledNames, type SetupDraft } from './flow/setup';
import { pruneSelfies, selfieKey, selfiesByPlayer, type Selfies } from './flow/selfies';
import { useMemory } from './flow/useMemory';
import { OnePhoneGame } from './one-phone/OnePhoneGame';
import { OwnPhonesHost } from './own-phones/OwnPhonesHost';
import { SetupScreen } from './screens/SetupScreen';
import { Tutorial } from './screens/Tutorial';

/**
 * Murubbi Shune Felbe (Uncle Heard That) root screen. The game owns its navigation: setup (with
 * the tutorial the first time), then the game, then back to setup with the
 * same table for another one.
 */
export function MurubbiScreen({ locale, onExit, rooms, familyFriendly = true }: GameScreenProps) {
  const { memory, loaded, update } = useMemory();
  const [draft, setDraft] = useState<SetupDraft>(() => ({ ...EMPTY_DRAFT, familyFriendly }));
  const [game, setGame] = useState<HostGame | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tutorial, setTutorial] = useState<'off' | 'before-start' | 'browse'>('off');
  const [hosting, setHosting] = useState<{ settings: MurubbiSettings; name: string } | null>(null);
  // Spec, "Selfies": "deleted after the game". They last while this table plays on, and go when it leaves.
  const [selfies, setSelfies] = useState<Selfies>({});
  const selfiesRef = useRef(selfies);
  selfiesRef.current = selfies;
  useEffect(() => () => Object.values(selfiesRef.current).forEach(deletePhoto), []);
  const leave = () => {
    Object.values(selfiesRef.current).forEach(deletePhoto);
    setSelfies({});
    onExit();
  };

  // Custom cards made on this phone come back for the next game.
  useEffect(() => {
    if (loaded) setDraft((d) => ({ ...d, customPrompts: memory.customPrompts, customAnswers: memory.customAnswers }));
    // Only once, when the memory has loaded.
  }, [loaded]);

  const start = () => {
    try {
      const settings = draftSettings(draft);
      if (settings.mode === 'own-phones' && rooms) {
        setHosting({ settings, name: cleanName(draft.names[0] ?? '') });
        setError(null);
        update((m) => ({ ...m, customPrompts: draft.customPrompts, customAnswers: draft.customAnswers }));
        return;
      }
      // A selfie whose name left the table is deleted now.
      const pruned = pruneSelfies(draft, selfies);
      pruned.drop.forEach(deletePhoto);
      setSelfies(pruned.keep);
      const players = draftPlayers(draft);
      // The seed only needs to differ between games; the engine never reads the clock itself.
      const seed = (Date.now() ^ (Math.random() * 0xffffffff)) >>> 0;
      const at = Date.now();
      let fresh = newGame(settings, players, seed, at);
      // Avatars go into the game like any action, so every screen and the replay see them.
      for (const [id, avatar] of Object.entries(draftAvatars(draft))) {
        fresh = apply(fresh, { type: 'setAvatar', playerId: id as PlayerId, avatar }, at).game;
      }
      setGame(fresh);
      setError(null);
      update((m) => ({
        ...rememberAvatars(rememberGroup(m, filledNames(draft)), draft.names, draft.avatars),
        customPrompts: draft.customPrompts,
        customAnswers: draft.customAnswers,
      }));
    } catch (e) {
      // Engine reasons are English-only; the screen says it in the reader's language.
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

  if (hosting && rooms) {
    return (
      <OwnPhonesHost
        locale={locale}
        rooms={rooms}
        settings={hosting.settings}
        hostName={hosting.name}
        onPlayAgain={() => {
          setDraft({ ...draft, deckLanguage: null });
          setHosting(null);
        }}
        onExit={onExit}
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
        onExit={leave}
        selfies={selfiesByPlayer(draft, selfies)}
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
      onExit={leave}
      ownPhones={!!rooms}
      error={error}
      selfies={selfies}
      onSelfie={(name, uri) =>
        setSelfies((all) => {
          const next: Record<string, string> = { ...all };
          if (uri) next[selfieKey(name)] = uri;
          else delete next[selfieKey(name)];
          return next;
        })
      }
    />
  );
}
