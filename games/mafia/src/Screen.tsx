import type { GameScreenProps } from '@tamasha/core';
import { Key, space, type } from '@tamasha/ui';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DEFAULT_SETTINGS, type HouseRules, type MafiaState, type PresetId } from './engine';
import { startDeal, type DealState } from './flow/deal';
import { act, seatCard, startGame } from './flow/game';
import { emptyDraft, toPlayers, type PlayersDraft } from './flow/players';
import { DealScreen } from './screens/DealScreen';
import { HouseRulesScreen } from './screens/HouseRulesScreen';
import { c } from './screens/parts';
import { PlayersScreen } from './screens/PlayersScreen';
import { RolesScreen } from './screens/RolesScreen';
import { UnlockScreen } from './screens/UnlockScreen';
import { numberedName, s } from './strings';

type Step =
  | { kind: 'players' }
  | { kind: 'roles' }
  | { kind: 'rules' }
  | { kind: 'deal'; deal: DealState }
  | { kind: 'unlock' }
  | { kind: 'host' };

/** Fresh randomness for each deal. Read here, outside the engine, and passed in through EngineContext. */
const seed = () => Math.floor(Math.random() * 2 ** 31);

/**
 * Mafia root screen: owns every step inside the game (spec "Screen flows: stage 1").
 * One phone, human host: Players -> Roles -> House rules + PIN -> Deal -> PIN unlock -> host.
 */
export function MafiaScreen({ locale, onExit }: GameScreenProps) {
  const [draft, setDraft] = useState<PlayersDraft>(emptyDraft);
  const [preset, setPreset] = useState<PresetId>('party');
  const [rules, setRules] = useState<HouseRules>(DEFAULT_SETTINGS.houseRules);
  const [pin, setPin] = useState('');
  const [game, setGame] = useState<MafiaState | null>(null);
  const [step, setStep] = useState<Step>({ kind: 'players' });
  const players = toPlayers(draft, (i) => numberedName(i, locale));

  const deal = () => {
    const settings = { ...DEFAULT_SETTINGS, setup: { kind: 'preset', preset } as const, houseRules: rules };
    const state = startGame(settings, players, seed(), Date.now());
    setGame(state);
    setStep({ kind: 'deal', deal: startDeal(state.players.length) });
  };

  switch (step.kind) {
    case 'players':
      return <PlayersScreen locale={locale} draft={draft} onChange={setDraft} onBack={onExit} onNext={() => setStep({ kind: 'roles' })} />;
    case 'roles':
      return (
        <RolesScreen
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
      return <UnlockScreen locale={locale} pin={pin} onUnlock={() => setStep({ kind: 'host' })} />;
    case 'host':
      return (
        <View style={styles.screen}>
          <Text style={[type.title, styles.title]}>{s.nightSoon[locale]}</Text>
          <Key label={s.back[locale]} variant="quiet" onPress={() => setStep({ kind: 'players' })} />
        </View>
      );
  }
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.wall, padding: space[4], gap: space[5], justifyContent: 'center' },
  title: { color: c.paper },
});
