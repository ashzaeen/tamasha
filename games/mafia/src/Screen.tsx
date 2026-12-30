import type { GameScreenProps } from '@tamasha/core';
import { Key, space, type } from '@tamasha/ui';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { startDeal, type DealState } from './flow/deal';
import { emptyDraft, toPlayers, type PlayersDraft } from './flow/players';
import { DealScreen, type CardFace } from './screens/DealScreen';
import { c } from './screens/parts';
import { PlayersScreen } from './screens/PlayersScreen';
import { numberedName, s } from './strings';

type Step = { kind: 'players' } | { kind: 'deal'; deal: DealState } | { kind: 'host' };

/**
 * Mafia root screen: owns every step inside the game (spec "Screen flows: stage 1").
 * Stage 1 so far: Players -> Deal -> hand-off to the host. Roles, house rules and
 * the night script land as the engine grows.
 */
export function MafiaScreen({ locale, onExit }: GameScreenProps) {
  const [draft, setDraft] = useState<PlayersDraft>(emptyDraft);
  const [step, setStep] = useState<Step>({ kind: 'players' });
  const players = toPlayers(draft, (i) => numberedName(i, locale));

  // The engine on main does not deal roles yet; DealScreen shows a neutral card until it does.
  const cardFor = (_index: number): CardFace | null => null;

  switch (step.kind) {
    case 'players':
      return (
        <PlayersScreen
          locale={locale}
          draft={draft}
          onChange={setDraft}
          onBack={onExit}
          onNext={() => setStep({ kind: 'deal', deal: startDeal(players.length) })}
        />
      );
    case 'deal':
      return (
        <DealScreen
          locale={locale}
          names={players.map((p) => p.name)}
          deal={step.deal}
          cardFor={cardFor}
          onChange={(deal) => setStep({ kind: 'deal', deal })}
          onRedeal={(deal) => setStep({ kind: 'deal', deal })}
          onHandOff={() => setStep({ kind: 'host' })}
        />
      );
    case 'host':
      return (
        <View style={styles.screen}>
          <Text style={[type.title, styles.title]}>{s.toHost[locale]}</Text>
          <Key label={s.back[locale]} variant="quiet" onPress={() => setStep({ kind: 'players' })} />
        </View>
      );
  }
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.wall, padding: space[4], gap: space[5], justifyContent: 'center' },
  title: { color: c.paper },
});
