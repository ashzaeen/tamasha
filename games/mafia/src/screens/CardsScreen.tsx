import type { Locale } from '@tamasha/core';
import { Key, minTap, radius, space, stroke, type } from '@tamasha/ui';
import { useState } from 'react';
import { ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { ROLE_CATALOG, TEAM_NAMES, type BuiltRoleId, type CardProblem, type CustomCard, type Team } from '../engine';
import {
  CARD_NAME_MAX,
  cardFromFile,
  cardToFile,
  CUSTOM_DESCRIPTION_MAX,
  deleteCard,
  draftProblems,
  EMPTY_DRAFT,
  FREE_TEXT_MAX,
  readyPowers,
  saveCard,
  toCard,
  toDraft,
  type CardBox,
  type CardDraft,
} from '../flow/customCards';
import { num, s } from '../strings';
import { c, PaperCard } from './parts';
import { Chip } from './TurnForm';
import { OpenFileKey } from './OpenFileKey';

/** Fresh ids for new cards; read here, on the phone, never in the engine. */
const newId = () => `${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;

const TEAMS: readonly Team[] = ['town', 'mafia', 'third-party'];

export function powerLine(card: Pick<CustomCard, 'power'>, locale: Locale): string {
  return card.power.kind === 'ready' ? `${s.powerLike[locale]} ${ROLE_CATALOG[card.power.role].name[locale]}` : `${s.cardHostOnly[locale]}: ${card.power.text}`;
}

function problemLine(p: CardProblem, locale: Locale): string {
  switch (p) {
    case 'no-name':
      return s.cardNeedsName[locale];
    case 'free-text-empty':
      return s.cardNeedsPower[locale];
    default:
      return s.cardTooLong[locale];
  }
}

/**
 * My cards (spec "Custom cards"): the host's own cards on this phone. Make one, edit it, delete it.
 * A free-text power is labelled "Host only". A calm working screen.
 */
export function CardsScreen({ locale, box, onBox, onClose }: { locale: Locale; box: CardBox; onBox: (box: CardBox) => void; onClose: () => void }) {
  const [editing, setEditing] = useState<{ id: string; draft: CardDraft } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);

  if (importing)
    return (
      <ImportCard
        locale={locale}
        onBack={() => setImporting(false)}
        onAdd={(card) => {
          onBox(saveCard(box, card));
          setImporting(false);
        }}
      />
    );

  if (editing)
    return (
      <CardEditor
        locale={locale}
        draft={editing.draft}
        onCancel={() => setEditing(null)}
        onSave={(draft) => {
          onBox(saveCard(box, toCard(draft, editing.id)));
          setEditing(null);
        }}
      />
    );

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={[type.title, styles.paper]}>
        {s.myCards[locale]}
      </Text>
      <Text style={[type.body, styles.muted]}>{s.myCardsHint[locale]}</Text>
      {box.cards.length === 0 && <Text style={[type.body, styles.muted]}>{s.noCardsYet[locale]}</Text>}
      {box.cards.map((card) => (
        <View key={card.id} style={styles.group}>
          <PaperCard>
            <Text style={[type.key, styles.ink]}>{card.name.en || card.name.bn}</Text>
            <Text style={[type.label, card.team === 'mafia' ? styles.sindoor : styles.inkMuted]}>{TEAM_NAMES[card.team][locale]}</Text>
            <Text style={[type.body, styles.ink]}>{powerLine(card, locale)}</Text>
            {!!(card.description.en || card.description.bn) && <Text style={[type.label, styles.inkMuted]}>{card.description.en || card.description.bn}</Text>}
          </PaperCard>
          {/* Keys sit on the wall, not on the card, so the quiet keys stay readable. */}
          {confirmDelete === card.id ? (
            <View style={styles.row}>
              <View style={styles.grow}>
                <Key label={s.cancel[locale]} variant="quiet" onPress={() => setConfirmDelete(null)} />
              </View>
              <View style={styles.grow}>
                <Key
                  label={s.removeSure[locale]}
                  onPress={() => {
                    onBox(deleteCard(box, card.id));
                    setConfirmDelete(null);
                  }}
                />
              </View>
            </View>
          ) : (
            <View style={styles.row}>
              <View style={styles.grow}>
                <Key label={s.edit[locale]} variant="quiet" onPress={() => setEditing({ id: card.id.slice('custom:'.length), draft: toDraft(card) })} />
              </View>
              <View style={styles.grow}>
                <Key label={s.shareCard[locale]} variant="quiet" onPress={() => Share.share({ title: card.name[locale], message: cardToFile(card) }).catch(() => {})} />
              </View>
              <View style={styles.grow}>
                <Key label={s.deleteSetup[locale]} variant="quiet" onPress={() => setConfirmDelete(card.id)} />
              </View>
            </View>
          )}
        </View>
      ))}
      <Key label={s.makeCard[locale]} variant="start" onPress={() => setEditing({ id: newId(), draft: EMPTY_DRAFT })} />
      <Key label={s.importCard[locale]} variant="quiet" onPress={() => setImporting(true)} />
      <Key label={s.back[locale]} variant="quiet" onPress={onClose} />
    </ScrollView>
  );
}

/** Import by pasting the shared file's text, with a preview before it is saved (spec "Custom cards"). */
function ImportCard({ locale, onBack, onAdd }: { locale: Locale; onBack: () => void; onAdd: (card: CustomCard) => void }) {
  const [text, setText] = useState('');
  const [id] = useState(newId);
  const result = text.trim() ? cardFromFile(text, id) : null;
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text accessibilityRole="header" style={[type.title, styles.paper]}>
        {s.importCard[locale]}
      </Text>
      <Text style={[type.body, styles.muted]}>{s.importCardHint[locale]}</Text>
      <OpenFileKey locale={locale} onText={setText} />
      <TextInput value={text} onChangeText={setText} multiline accessibilityLabel={s.importCardHint[locale]} style={[type.label, styles.input, styles.paste]} />
      {result && !result.ok && <Text style={[type.body, styles.warn]}>{(result.reason === 'newer-version' ? s.importNewer : s.importCardBad)[locale]}</Text>}
      {result?.ok && (
        <>
          <Text style={[type.key, styles.warn]}>{s.preview[locale]}</Text>
          <PaperCard>
            <Text style={[type.key, styles.ink]}>{result.card.name[locale]}</Text>
            <Text style={[type.label, result.card.team === 'mafia' ? styles.sindoor : styles.inkMuted]}>{TEAM_NAMES[result.card.team][locale]}</Text>
            <Text style={[type.body, styles.ink]}>{powerLine(result.card, locale)}</Text>
            {!!result.card.description[locale] && <Text style={[type.label, styles.inkMuted]}>{result.card.description[locale]}</Text>}
          </PaperCard>
          <Key label={s.addToMyCards[locale]} variant="start" onPress={() => onAdd(result.card)} />
        </>
      )}
      <Key label={s.back[locale]} variant="quiet" onPress={onBack} />
    </ScrollView>
  );
}

function CardEditor({ locale, draft: start, onSave, onCancel }: { locale: Locale; draft: CardDraft; onSave: (d: CardDraft) => void; onCancel: () => void }) {
  const [d, setD] = useState<CardDraft>(start);
  const set = (patch: Partial<CardDraft>) => setD((prev) => ({ ...prev, ...patch }));
  const problems = draftProblems(d);
  const powers = readyPowers();
  const free = d.power.kind === 'free-text';
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text accessibilityRole="header" style={[type.title, styles.paper]}>
        {s.makeCard[locale]}
      </Text>

      <Text style={[type.label, styles.paper]}>{s.cardName[locale]}</Text>
      <TextInput value={d.name} onChangeText={(name) => set({ name })} maxLength={CARD_NAME_MAX} accessibilityLabel={s.cardName[locale]} style={[type.body, styles.input]} />

      <Text style={[type.label, styles.paper]}>{`${s.cardDescription[locale]} (${num(d.description.length, locale)}/${num(CUSTOM_DESCRIPTION_MAX, locale)})`}</Text>
      <TextInput
        value={d.description}
        onChangeText={(description) => set({ description })}
        maxLength={CUSTOM_DESCRIPTION_MAX}
        multiline
        accessibilityLabel={s.cardDescription[locale]}
        style={[type.body, styles.input, styles.tall]}
      />

      <Text style={[type.label, styles.paper]}>{s.cardTeam[locale]}</Text>
      <View style={styles.grid} accessibilityRole="radiogroup">
        {TEAMS.map((t) => (
          <Chip key={t} label={TEAM_NAMES[t][locale]} picked={d.team === t} onPress={() => set({ team: t })} />
        ))}
      </View>

      <Text style={[type.label, styles.paper]}>{s.cardPower[locale]}</Text>
      <View style={styles.grid} accessibilityRole="radiogroup">
        <Chip label={s.readyPower[locale]} picked={!free} onPress={() => free && set({ power: { kind: 'ready', role: 'vanilla-townie' } })} />
        <Chip label={s.ownPower[locale]} picked={free} onPress={() => !free && set({ power: { kind: 'free-text', text: '' } })} />
      </View>
      {d.power.kind === 'free-text' ? (
        <>
          <Text style={[type.label, styles.warn]}>{s.hostOnlyHint[locale]}</Text>
          <TextInput
            value={d.power.text}
            onChangeText={(text) => set({ power: { kind: 'free-text', text } })}
            maxLength={FREE_TEXT_MAX}
            multiline
            accessibilityLabel={s.ownPower[locale]}
            style={[type.body, styles.input, styles.tall]}
          />
        </>
      ) : (
        (Object.entries(powers) as [Team, BuiltRoleId[]][]).map(([team, ids]) => (
          <View key={team} style={styles.group}>
            <Text style={[type.label, styles.muted]}>{TEAM_NAMES[team][locale]}</Text>
            <View style={styles.grid}>
              {ids.map((id) => (
                <Chip key={id} label={ROLE_CATALOG[id].name[locale]} picked={d.power.kind === 'ready' && d.power.role === id} onPress={() => set({ power: { kind: 'ready', role: id } })} />
              ))}
            </View>
          </View>
        ))
      )}

      <PaperCard>
        <Text style={[type.key, styles.ink]}>{d.name.trim() || '—'}</Text>
        <Text style={[type.label, d.team === 'mafia' ? styles.sindoor : styles.inkMuted]}>{TEAM_NAMES[d.team][locale]}</Text>
        <Text style={[type.body, styles.ink]}>{powerLine(d, locale)}</Text>
      </PaperCard>

      {problems.map((p) => (
        <Text key={p} style={[type.label, styles.warn]}>
          {problemLine(p, locale)}
        </Text>
      ))}
      <Key label={s.saveCard[locale]} variant="start" disabled={problems.length > 0} onPress={() => onSave(d)} />
      <Key label={s.cancel[locale]} variant="quiet" onPress={onCancel} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.wall },
  content: { padding: space[4], gap: space[3], paddingBottom: space[6], width: '100%', maxWidth: 560, alignSelf: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  group: { gap: space[2] },
  row: { flexDirection: 'row', gap: space[3] },
  grow: { flex: 1 },
  input: { minHeight: minTap, borderWidth: stroke.control, borderColor: c.ink, borderRadius: radius.switch, backgroundColor: c.paper, color: c.ink, paddingHorizontal: space[3] },
  paste: { minHeight: minTap * 3, paddingVertical: space[2], textAlignVertical: 'top' },
  tall: { minHeight: minTap * 2, paddingVertical: space[2], textAlignVertical: 'top' },
  paper: { color: c.paper },
  muted: { color: c.textMuted },
  warn: { color: c.marigold },
  ink: { color: c.ink },
  inkMuted: { color: c.tin },
  sindoor: { color: c.sindoor },
});
