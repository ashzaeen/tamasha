import type { Locale, LocalizedText } from '@tamasha/core';
import { drop, Key, radius, space, stroke, type } from '@tamasha/ui';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { currentIndex, done, markSeen, redeal, type DealState } from '../flow/deal';
import { s } from '../strings';
import { c } from './parts';

/** What a held card shows. Comes from the engine's view for that one player. */
export interface CardFace {
  readonly role: LocalizedText;
  readonly team: LocalizedText;
  readonly blurb?: LocalizedText;
}

export interface DealScreenProps {
  locale: Locale;
  names: readonly string[];
  deal: DealState;
  /** The card for the player at this seat, or null while the engine has none. */
  cardFor: (index: number) => CardFace | null;
  onChange: (deal: DealState) => void;
  /** Redeal pressed and confirmed: the caller reshuffles in the engine, then this state restarts. */
  onRedeal: (deal: DealState) => void;
  /** Everyone has seen their card; the host takes the phone. */
  onHandOff: () => void;
}

/**
 * Dealing on one phone (spec, steps 1-5). A secret-reveal screen: wall, dimmed, no
 * scenery. Every card back looks the same until held (Host control and peeking).
 */
export function DealScreen({ locale, names, deal, cardFor, onChange, onRedeal, onHandOff }: DealScreenProps) {
  const [holding, setHolding] = useState(false);
  const [confirmRedeal, setConfirmRedeal] = useState(false);
  const index = currentIndex(deal);

  if (index === null) {
    return (
      <View style={styles.screen}>
        <View style={styles.middle}>
          <Text accessibilityRole="header" style={[type.title, styles.paper]}>
            {s.toHost[locale]}
          </Text>
        </View>
        <Key label={s.hostTakes[locale]} onPress={onHandOff} />
      </View>
    );
  }

  const name = names[index] ?? '';
  const face = cardFor(index);
  const seen = deal.step.kind === 'pass' && deal.step.seen;

  return (
    <View style={styles.screen}>
      <View style={styles.head}>
        <Text style={[type.body, styles.muted]}>{s.passTo[locale]}</Text>
        <Text accessibilityRole="header" style={[type.headline, styles.paper]} numberOfLines={1} adjustsFontSizeToFit>
          {name}
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={s.holdToSee[locale]}
        accessibilityHint={s.letGoToHide[locale]}
        onPressIn={() => setHolding(true)}
        onPressOut={() => {
          setHolding(false);
          onChange(markSeen(deal));
        }}
        style={styles.middle}
      >
        <View style={styles.cardWrap}>
          <View style={styles.cardDrop} />
          <View style={[styles.card, holding ? styles.cardFront : styles.cardBack]}>
            {holding ? (
              face ? (
                <>
                  <Text style={[type.label, styles.ink]}>{face.team[locale]}</Text>
                  <Text style={[type.headline, styles.ink]} adjustsFontSizeToFit numberOfLines={2}>
                    {face.role[locale]}
                  </Text>
                  {face.blurb && <Text style={[type.body, styles.ink]}>{face.blurb[locale]}</Text>}
                </>
              ) : (
                <Text style={[type.title, styles.ink]}>{s.noCardYet[locale]}</Text>
              )
            ) : (
              <Text style={[type.key, styles.paper]}>{s.holdToSee[locale]}</Text>
            )}
          </View>
        </View>
      </Pressable>

      {confirmRedeal ? (
        <View style={styles.keys}>
          <Text style={[type.body, styles.paper]}>{s.redealSure[locale]}</Text>
          <Key
            label={s.redealYes[locale]}
            variant="start"
            onPress={() => {
              setConfirmRedeal(false);
              onRedeal(redeal(deal));
            }}
          />
          <Key label={s.cancel[locale]} variant="quiet" onPress={() => setConfirmRedeal(false)} />
        </View>
      ) : (
        <View style={styles.keys}>
          <Key label={s.done[locale]} onPress={() => onChange(done(deal))} disabled={!seen || holding} />
          <Key label={s.redeal[locale]} variant="quiet" onPress={() => setConfirmRedeal(true)} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.skyNear, padding: space[4], gap: space[4], justifyContent: 'space-between' },
  head: { alignItems: 'center', gap: space[1], paddingTop: space[5] },
  middle: { flex: 1, justifyContent: 'center' },
  keys: { gap: space[3] },
  paper: { color: c.paper, textAlign: 'center' },
  muted: { color: c.textMuted },
  ink: { color: c.ink, textAlign: 'center' },
  cardWrap: { position: 'relative', aspectRatio: 0.7, alignSelf: 'center', width: '72%' },
  cardDrop: { position: 'absolute', left: drop.paste, right: -drop.paste, top: drop.paste, bottom: -drop.paste, backgroundColor: c.ink, borderRadius: radius.card },
  card: {
    flex: 1,
    borderWidth: stroke.control,
    borderColor: c.ink,
    borderRadius: radius.card,
    padding: space[4],
    gap: space[3],
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Same back for every player, so nobody can tell a role from across the table.
  cardBack: { backgroundColor: c.tin },
  cardFront: { backgroundColor: c.paper },
});
