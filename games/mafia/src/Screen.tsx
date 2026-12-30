import type { GameScreenProps } from '@tamasha/core';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { DEFAULT_SETTINGS, type HouseRules, type MafiaAction, type MafiaState, type PresetId, type RoleId } from './engine';
import { startDeal, type DealState } from './flow/deal';
import { act, presetDeck, seatCard, startGame } from './flow/game';
import { emptyDraft, toPlayers, type PlayersDraft } from './flow/players';
import { dawn } from './flow/night';
import { DayScreen } from './screens/DayScreen';
import { DealScreen } from './screens/DealScreen';
import { EndScreen } from './screens/EndScreen';
import { HowToPlayScreen, RoleHelpScreen } from './screens/HelpScreens';
import { HostPlayersScreen } from './screens/HostPlayersScreen';
import { HouseRulesScreen } from './screens/HouseRulesScreen';
import { NightScreen } from './screens/NightScreen';
import { PlayersScreen } from './screens/PlayersScreen';
import { RolesScreen } from './screens/RolesScreen';
import { UnlockScreen } from './screens/UnlockScreen';
import { numberedName } from './strings';

type Step = { kind: 'players' } | { kind: 'roles' } | { kind: 'rules' } | { kind: 'deal'; deal: DealState } | { kind: 'unlock' } | { kind: 'play' };

/** Fresh randomness for each deal. Read here, outside the engine, and passed in through EngineContext. */
const seed = () => Math.floor(Math.random() * 2 ** 31);

/**
 * Mafia root screen: owns every step inside the game (spec "Screen flows: stage 1").
 * One phone, human host: Players -> Roles -> House rules + PIN -> Deal -> PIN unlock
 * -> night and day until someone wins -> End.
 */
export function MafiaScreen({ locale, onExit }: GameScreenProps) {
  const [draft, setDraft] = useState<PlayersDraft>(emptyDraft);
  const [preset, setPreset] = useState<PresetId>('party');
  const [rules, setRules] = useState<HouseRules>(DEFAULT_SETTINGS.houseRules);
  const [pin, setPin] = useState('');
  const [game, setGame] = useState<MafiaState | null>(null);
  const [step, setStep] = useState<Step>({ kind: 'players' });
  // One seed per night: the host's result signals and the dawn resolution must agree.
  const [nightSeed, setNightSeed] = useState(seed);
  const [hostTools, setHostTools] = useState(false);
  const [help, setHelp] = useState<'how' | 'roles' | null>(null);
  const players = toPlayers(draft, (i) => numberedName(i, locale));

  const deal = () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      setup: { kind: 'preset', preset } as const,
      houseRules: rules,
    };
    const state = startGame(settings, players, seed(), Date.now());
    setGame(state);
    setStep({ kind: 'deal', deal: startDeal(state.players.length) });
  };

  /** Host actions go through the engine; an illegal one leaves the game as it was. */
  const dispatch = (action: MafiaAction) => {
    if (!game) return;
    try {
      setGame(act(game, action, seed(), Date.now()));
    } catch {
      // The screens only offer legal actions; a stale tap is ignored.
    }
  };

  const helpScreen = (() => {
    if (help === 'how') return <HowToPlayScreen locale={locale} onClose={() => setHelp(null)} />;
    if (help !== 'roles') return null;
    // During play: the cards actually dealt. Before the deal: the chosen setup's cards.
    const roles: RoleId[] =
      game && step.kind === 'play' ? [...new Set(game.players.map((p) => p.role))] : (Object.keys(presetDeck(preset, players.length) ?? {}) as RoleId[]);
    return <RoleHelpScreen locale={locale} roles={roles} onClose={() => setHelp(null)} />;
  })();
  if (helpScreen && step.kind !== 'play') return helpScreen;

  switch (step.kind) {
    case 'players':
      return (
        <PlayersScreen
          locale={locale}
          draft={draft}
          onChange={setDraft}
          onBack={onExit}
          onHowToPlay={() => setHelp('how')}
          onNext={() => setStep({ kind: 'roles' })}
        />
      );
    case 'roles':
      return (
        <RolesScreen
          onRoleHelp={() => setHelp('roles')}
          locale={locale}
          playerCount={players.length}
          preset={preset}
          onPreset={setPreset}
          onBack={() => setStep({ kind: 'players' })}
          onNext={() => setStep({ kind: 'rules' })}
        />
      );
    case 'rules':
      return (
        <HouseRulesScreen
          locale={locale}
          mode="one-phone"
          rules={rules}
          onRules={setRules}
          pin={pin}
          onPin={setPin}
          onBack={() => setStep({ kind: 'roles' })}
          onNext={deal}
        />
      );
    case 'deal':
      if (!game) return null;
      return (
        <DealScreen
          locale={locale}
          names={game.players.map((p) => p.name)}
          deal={step.deal}
          cardFor={(i) => seatCard(game, i)}
          onChange={(d) => setStep({ kind: 'deal', deal: d })}
          onRedeal={(d) => {
            setGame(act(game, { type: 'redeal' }, seed(), Date.now()));
            setStep({ kind: 'deal', deal: d });
          }}
          onHandOff={() => setStep({ kind: 'unlock' })}
        />
      );
    case 'unlock':
      return (
        <UnlockScreen
          locale={locale}
          pin={pin}
          onUnlock={() => {
            if (game?.phase.kind === 'deal') dispatch({ type: 'start' });
            setStep({ kind: 'play' });
          }}
        />
      );
    case 'play':
      if (!game) return null;
      if (game.phase.kind === 'night' || game.phase.kind === 'day') {
        // Host tools sit over the current screen, so closing them keeps the night's place and the timer.
        return (
          <View style={styles.fill}>
            {renderPlay(game)}
            {hostTools && (
              <View style={StyleSheet.absoluteFill}>
                <HostPlayersScreen
                  locale={locale}
                  game={game}
                  dispatch={dispatch}
                  onClose={() => setHostTools(false)}
                  onRoleHelp={() => setHelp('roles')}
                />
              </View>
            )}
            {helpScreen && <View style={StyleSheet.absoluteFill}>{helpScreen}</View>}
          </View>
        );
      }
      return renderPlay(game);
  }

  function renderPlay(game: MafiaState) {
    if (game.phase.kind === 'night') {
      return (
        <NightScreen
          key={`night-${game.phase.night}`}
          locale={locale}
          game={game}
          seed={nightSeed}
          onGame={setGame}
          onHostTools={() => setHostTools(true)}
          onDawn={() => {
            setGame(dawn(game, nightSeed, Date.now()));
            setNightSeed(seed());
          }}
        />
      );
    }
    if (game.phase.kind === 'day')
      return <DayScreen key={`day-${game.phase.day}`} locale={locale} game={game} dispatch={dispatch} onHostTools={() => setHostTools(true)} />;
    if (game.phase.kind === 'over') {
      return (
        <EndScreen
          locale={locale}
          game={game}
          onAgain={() => {
            setHostTools(false);
            deal();
          }}
          onPlayers={() => {
            setHostTools(false);
            setStep({ kind: 'players' });
          }}
        />
      );
    }
    return null;
  }
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
