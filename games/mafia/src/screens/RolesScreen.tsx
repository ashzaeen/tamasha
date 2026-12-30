import type { Locale } from '@tamasha/core';
import { Key, minTap, radius, space, stroke, type } from '@tamasha/ui';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { isRoleId, ROLE_CATALOG, TEAM_NAMES, type CustomCard, type PresetId, type RoleCounts, type RoleId, type SetupProblem, type Team, type BuiltRoleId } from '../engine';
import { addableRoles, bump } from '../flow/deck';
import { addableCards, meterDeck } from '../flow/customCards';
import { needleFor } from '../flow/balance';
import { deckByTeam, isLopsided, setupProblems } from '../flow/game';
import { num, playerCountLabel, s } from '../strings';
import { c, IconTap, PaperCard } from './parts';

export interface RolesScreenProps {
  locale: Locale;
  playerCount: number;
  preset: PresetId;
  /** The deck to deal: the preset's, or the host's edited copy. */
  deck: RoleCounts;
  /** True once the host has swapped a role. */
  edited: boolean;
  onPreset: (preset: PresetId) => void;
  onDeck: (deck: RoleCounts) => void;
  /** Cards this mode cannot run (spec "What works where"); Next stays off while any are in the deck. */
  blocked?: readonly RoleId[];
  /** Label for the forward key; the setup editor says Save. */
  nextLabel?: string;
  /** Opens the setup library (spec "Setup library"). */
  onLibrary?: () => void;
  /** Opens My cards (spec "Custom cards"). */
  onCards?: () => void;
  /** My cards, which the host may add to the deck (spec "Custom cards"). */
  cards?: readonly CustomCard[];
  onNext: () => void;
  onBack: () => void;
  onRoleHelp?: () => void;
}

export function problemText(p: SetupProblem, locale: Locale): string {
  switch (p.code) {
    case 'not-in-stage-1':
      return `${s.notBuiltYet[locale]} ${p.roles.map((r) => ROLE_CATALOG[r].name[locale]).join(', ')}`;
    case 'count-mismatch':
    case 'player-count-out-of-range':
      return s.countMismatch[locale];
    case 'no-mafia':
      return s.noMafia[locale];
    case 'no-town':
      return s.noTown[locale];
    default:
      return s.setupBroken[locale];
  }
}

/** Setup step 3 / Screen flows 2: Party (default) or Balanced, sized to the table. */
export function RolesScreen({ locale, playerCount, preset, deck, edited, onPreset, onDeck, onNext, onBack, onRoleHelp, blocked = [], nextLabel, onLibrary, onCards, cards = [] }: RolesScreenProps) {
  const [editing, setEditing] = useState(false);
  const problems = setupProblems(deck, playerCount, cards);
  const nameOf = (id: string) => (isRoleId(id) ? ROLE_CATALOG[id].name[locale] : (cards.find((c) => c.id === id)?.name[locale] ?? id));
  const extra = addableCards(deck, { cards });
  const choices: { id: PresetId; label: typeof s.party; hint: typeof s.party }[] = [
    { id: 'party', label: s.party, hint: s.partyHint },
    { id: 'balanced', label: s.balanced, hint: s.balancedHint },
  ];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={[type.title, styles.paper]}>
        {s.rolesTitle[locale]}
      </Text>
      <Text style={[type.body, styles.muted]}>{playerCountLabel(playerCount, locale)}</Text>

      <View style={styles.choices} accessibilityRole="radiogroup">
        {choices.map((ch) => {
          const picked = ch.id === preset && !edited;
          return (
            <Pressable
              key={ch.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: picked }}
              accessibilityLabel={`${ch.label[locale]}. ${ch.hint[locale]}`}
              onPress={() => onPreset(ch.id)}
              style={[styles.choice, picked ? styles.choicePicked : styles.choiceIdle]}
            >
              <Text style={[type.key, { color: picked ? c.ink : c.paper }]}>{ch.label[locale]}</Text>
              <Text style={[type.label, { color: picked ? c.ink : c.textMuted }]}>{ch.hint[locale]}</Text>
            </Pressable>
          );
        })}
      </View>

      <PaperCard>
        {deckByTeam(deck, cards).map((group) => (
          <View key={group.team} style={styles.group}>
            <Text style={[type.label, group.team === 'mafia' ? styles.sindoor : styles.inkMuted]}>{group.name[locale]}</Text>
            {group.lines.map((line) => (
              <View key={line.role} style={styles.line}>
                <Text style={[type.body, styles.ink, styles.grow]}>{line.name[locale]}</Text>
                {(editing || line.count > 1) && <Text style={[type.body, styles.ink]}>× {num(line.count, locale)}</Text>}
                {editing && (
                  <>
                    <IconTap
                      tone="ink"
                      glyph="−"
                      label={`${s.fewer[locale]}: ${line.name[locale]}`}
                      onPress={() => onDeck(bump(deck, line.role, -1))}
                    />
                    <IconTap
                      tone="ink"
                      glyph="+"
                      label={`${s.more[locale]}: ${line.name[locale]}`}
                      onPress={() => onDeck(bump(deck, line.role, 1))}
                    />
                  </>
                )}
              </View>
            ))}
          </View>
        ))}
      </PaperCard>

      {editing && (
        <View style={styles.addBox}>
          <Text style={[type.body, styles.paper]}>{s.addRole[locale]}</Text>
          {(Object.entries(addableRoles(deck)) as [Team, BuiltRoleId[]][]).map(([team, ids]) =>
            ids.length ? (
              <View key={team} style={styles.group}>
                <Text style={[type.label, styles.muted]}>{TEAM_NAMES[team][locale]}</Text>
                <View style={styles.chips}>
                  {ids.map((id) => (
                    <Pressable
                      key={id}
                      accessibilityRole="button"
                      accessibilityLabel={`${s.addRole[locale]}: ${ROLE_CATALOG[id].name[locale]}`}
                      onPress={() => onDeck(bump(deck, id, 1))}
                      style={styles.addChip}
                    >
                      <Text style={[type.label, styles.paper]}>{`+ ${ROLE_CATALOG[id].name[locale]}`}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null,
          )}
        </View>
      )}
      {editing && extra.length > 0 && (
        <View style={styles.addBox}>
          <Text style={[type.body, styles.paper]}>{s.addMyCard[locale]}</Text>
          <View style={styles.chips}>
            {extra.map((card) => (
              <Pressable
                key={card.id}
                accessibilityRole="button"
                accessibilityLabel={`${s.addMyCard[locale]}: ${card.name[locale]}`}
                onPress={() => onDeck(bump(deck, card.id as RoleId, 1))}
                style={styles.addChip}
              >
                <Text style={[type.label, styles.paper]}>{`+ ${card.name[locale]}`}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}
      <Key label={editing ? s.doneEditing[locale] : s.swapRoles[locale]} variant="quiet" onPress={() => setEditing(!editing)} />

      {edited && <BalanceMeter locale={locale} deck={meterDeck(deck, cards) as RoleCounts} />}
      {isLopsided(deck, cards) && <Text style={[type.label, styles.warn]}>{s.lopsided[locale]}</Text>}
      {problems.map((p) => (
        <Text key={p.code} style={[type.label, styles.warn]}>
          {problemText(p, locale)}
        </Text>
      ))}

      {blocked.length > 0 && (
        <Text style={[type.label, styles.warn]}>{`${s.notWithApp[locale]} ${blocked.map(nameOf).join(', ')}`}</Text>
      )}
      <Key label={nextLabel ?? s.next[locale]} onPress={onNext} disabled={problems.length > 0 || blocked.length > 0} />
      {onLibrary && <Key label={s.library[locale]} variant="quiet" onPress={onLibrary} />}
      {onCards && <Key label={s.myCards[locale]} variant="quiet" onPress={onCards} />}
      {onRoleHelp && <Key label={s.roleHelp[locale]} variant="quiet" onPress={onRoleHelp} />}
      <Key label={s.back[locale]} variant="quiet" onPress={onBack} />
    </ScrollView>
  );
}

/** Balance meter for a custom setup (spec "Beginners"): a bar from Town to Mafia with a needle. */
function BalanceMeter({ locale, deck }: { locale: Locale; deck: RoleCounts }) {
  const { position, leans } = needleFor(deck);
  const label = { town: s.leansTown, even: s.leansEven, mafia: s.leansMafia }[leans][locale];
  return (
    <View style={styles.meter} accessible accessibilityRole="text" accessibilityLabel={`${s.balance[locale]}: ${label}`}>
      <View style={styles.meterHead}>
        <Text style={[type.label, styles.muted]}>{s.balance[locale]}</Text>
        <Text style={[type.label, leans === 'even' ? styles.paper : styles.warn]}>{label}</Text>
      </View>
      <View style={styles.bar}>
        <View style={[styles.half, styles.townHalf]}>
          <Text style={[type.label, styles.ink]}>{TEAM_NAMES.town[locale]}</Text>
        </View>
        <View style={[styles.half, styles.mafiaHalf]}>
          <Text style={[type.label, styles.onSindoor]}>{TEAM_NAMES.mafia[locale]}</Text>
        </View>
        <View style={[styles.needle, { left: `${position * 100}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.wall },
  content: { padding: space[4], gap: space[3], paddingBottom: space[6] },
  paper: { color: c.paper },
  muted: { color: c.textMuted },
  warn: { color: c.marigold },
  ink: { color: c.ink },
  inkMuted: { color: c.tin },
  sindoor: { color: c.sindoor },
  grow: { flex: 1 },
  meter: { gap: space[1] },
  meterHead: { flexDirection: 'row', justifyContent: 'space-between' },
  bar: { flexDirection: 'row', height: minTap, borderWidth: stroke.control, borderColor: c.ink, borderRadius: radius.small, overflow: 'hidden' },
  half: { flex: 1, justifyContent: 'center', paddingHorizontal: space[2] },
  townHalf: { backgroundColor: c.teal },
  mafiaHalf: { backgroundColor: c.sindoor, alignItems: 'flex-end' },
  onSindoor: { color: c.paperBright },
  needle: { position: 'absolute', top: 0, bottom: 0, width: stroke.control * 2, marginLeft: -stroke.control, backgroundColor: c.paper, borderColor: c.ink, borderWidth: stroke.detail / 2 },
  choices: { flexDirection: 'row', gap: space[3] },
  choice: { flex: 1, minHeight: minTap * 2, borderRadius: radius.switch, borderWidth: stroke.control, padding: space[3], gap: space[1] },
  choicePicked: { backgroundColor: c.marigold, borderColor: c.ink },
  choiceIdle: { backgroundColor: 'transparent', borderColor: c.paper, borderStyle: 'dashed' },
  group: { gap: space[1] },
  line: { flexDirection: 'row', alignItems: 'center', gap: space[2], minHeight: minTap },
  addBox: { gap: space[3] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  addChip: {
    minHeight: minTap,
    paddingHorizontal: space[3],
    borderRadius: radius.round,
    borderWidth: stroke.detail,
    borderColor: c.paper,
    borderStyle: 'dashed',
    justifyContent: 'center',
  },
});
