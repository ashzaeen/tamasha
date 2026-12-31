import type { Locale } from '@tamasha/core';
import { Key, minTap, radius, space, stroke, type } from '@tamasha/ui';
import { useState } from 'react';
import { ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { MAX_PLAYERS, MIN_PLAYERS, ROLE_CATALOG, isRoleId, type PresetId, type RoleCounts } from '../engine';
import {
  appSetup,
  cleanName,
  copySetup,
  deleteSetup,
  fromFile,
  newSetup,
  saveSetup,
  setupChecks,
  SETUP_NAME_MAX,
  summary,
  toFile,
  type Library,
  type LibraryProblem,
  type SavedSetup,
} from '../flow/library';
import type { ModeChoice } from '../flow/mode';
import { num, playerCountLabel, s } from '../strings';
import { c, IconTap, PaperCard } from './parts';
import { problemText, RolesScreen } from './RolesScreen';
import { OpenFileKey } from './OpenFileKey';

/** Fresh ids for saved setups; read here, on the phone, never in the engine. */
const newId = () => `${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;

export interface LibraryScreenProps {
  locale: Locale;
  library: Library;
  onLibrary: (lib: Library) => void;
  /** Players at this table, for the checks. */
  table: number;
  mode: ModeChoice;
  /** Use an app setup for this table. */
  onUsePreset: (preset: PresetId) => void;
  /** Use one of the host's setups: its deck and house rules. */
  onUseSetup: (setup: SavedSetup) => void;
  onClose: () => void;
}

type View_ = { kind: 'list' } | { kind: 'name'; setup: SavedSetup } | { kind: 'cards'; setup: SavedSetup } | { kind: 'import' };

/**
 * Setup library (spec "Setup library"): the app's setups and the host's own in
 * one list. Make your own, edit, copy, delete, share as a file, import with a
 * preview. A calm working screen.
 */
export function LibraryScreen({ locale, library, onLibrary, table, mode, onUsePreset, onUseSetup, onClose }: LibraryScreenProps) {
  const [view, setView] = useState<View_>({ kind: 'list' });
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  if (view.kind === 'name') return <NameStep locale={locale} setup={view.setup} onBack={() => setView({ kind: 'list' })} onNext={(setup) => setView({ kind: 'cards', setup })} />;
  if (view.kind === 'cards') {
    const setup = view.setup;
    return (
      <RolesScreen
        locale={locale}
        playerCount={setup.players}
        preset="party"
        deck={setup.roles}
        edited
        onPreset={(p) => setView({ kind: 'cards', setup: { ...setup, roles: appSetup(p, setup.players) ?? setup.roles } })}
        onDeck={(roles) => setView({ kind: 'cards', setup: { ...setup, roles } })}
        nextLabel={s.save[locale]}
        onNext={() => {
          onLibrary(saveSetup(library, setup));
          setView({ kind: 'list' });
        }}
        onBack={() => setView({ kind: 'name', setup })}
      />
    );
  }
  if (view.kind === 'import') return <ImportStep locale={locale} table={table} mode={mode} onBack={() => setView({ kind: 'list' })} onAdd={(setup) => (onLibrary(saveSetup(library, setup)), setView({ kind: 'list' }))} />;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={[type.title, styles.paper]}>{s.library[locale]}</Text>
      <Text style={[type.body, styles.muted]}>{playerCountLabel(table, locale)}</Text>

      <Text style={[type.key, styles.warn]}>{s.appSetups[locale]}</Text>
      {(['party', 'balanced'] as const).map((p) => {
        const deck = appSetup(p, table);
        return (
          <View key={p} style={styles.item}>
            <Text style={[type.key, styles.paper]}>{s[p][locale]}</Text>
            <Text style={[type.label, styles.muted]}>{s[`${p}Hint`][locale]}</Text>
            <Key label={s.useSetup[locale]} variant="ready" onPress={() => onUsePreset(p)} disabled={!deck} />
          </View>
        );
      })}

      <Text style={[type.key, styles.warn]}>{s.yourSetups[locale]}</Text>
      {library.setups.length === 0 && <Text style={[type.body, styles.muted]}>{s.noSetupsYet[locale]}</Text>}
      {library.setups.map((setup) => {
        const sum = summary(setup);
        const problems = setupChecks(setup, table, mode);
        const custom = setup.customCards.length > 0;
        return (
          <View key={setup.id} style={styles.item}>
            <Text style={[type.key, styles.paper]}>{sum.name}</Text>
            <Text style={[type.label, styles.muted]}>{`${playerCountLabel(sum.players, locale)} · ${num(sum.cards, locale)} ${s.cardsCount[locale]}`}</Text>
            {problems.map((p, i) => (
              <Text key={i} style={[type.label, styles.warn]}>{libraryProblemText(p, locale)}</Text>
            ))}
            {custom && <Text style={[type.label, styles.warn]}>{s.customSoon[locale]}</Text>}
            <Key label={s.useSetup[locale]} variant="ready" onPress={() => onUseSetup(setup)} disabled={problems.length > 0 || custom} />
            {confirmDelete === setup.id ? (
              <View style={styles.row}>
                <Text style={[type.body, styles.paper, styles.grow]}>{s.removeSure[locale]}</Text>
                <Key label={s.deleteSetup[locale]} variant="start" onPress={() => (onLibrary(deleteSetup(library, setup.id)), setConfirmDelete(null))} />
                <Key label={s.cancel[locale]} variant="quiet" onPress={() => setConfirmDelete(null)} />
              </View>
            ) : (
              <View style={styles.row}>
                <SmallKey label={s.edit[locale]} onPress={() => setView({ kind: 'name', setup })} disabled={custom} />
                <SmallKey label={s.copy[locale]} onPress={() => onLibrary(copySetup(library, setup.id, newId(), s.copyMark[locale]))} />
                <SmallKey label={s.share[locale]} onPress={() => Share.share({ title: setup.name, message: toFile(setup) }).catch(() => {})} />
                <SmallKey label={s.deleteSetup[locale]} onPress={() => setConfirmDelete(setup.id)} />
              </View>
            )}
          </View>
        );
      })}

      <Key label={s.makeOwn[locale]} onPress={() => setView({ kind: 'name', setup: newSetup(newId(), '', table) })} />
      <Key label={s.importSetup[locale]} variant="quiet" onPress={() => setView({ kind: 'import' })} />
      <Key label={s.close[locale]} variant="quiet" onPress={onClose} />
    </ScrollView>
  );
}

export function libraryProblemText(p: LibraryProblem, locale: Locale): string {
  if (p.code === 'wrong-table') return s.wrongTable[locale];
  if (p.code === 'not-in-mode') return `${s.notInMode[locale]} ${p.roles.map((r) => (isRoleId(r) ? ROLE_CATALOG[r].name[locale] : r)).join(', ')}`;
  return problemText(p, locale);
}

function SmallKey({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <View style={styles.small}>
      <Key label={label} variant="quiet" onPress={onPress} disabled={disabled} />
    </View>
  );
}

/** Make your own, step 1: a name and a player count. Step 2 is the card editor. */
function NameStep({ locale, setup, onBack, onNext }: { locale: Locale; setup: SavedSetup; onBack: () => void; onNext: (s: SavedSetup) => void }) {
  const [name, setName] = useState(setup.name);
  const [players, setPlayers] = useState(setup.players);
  const resize = (n: number) => setPlayers(Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, n)));
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text accessibilityRole="header" style={[type.title, styles.paper]}>{s.makeOwn[locale]}</Text>
      <Text style={[type.body, styles.paper]}>{s.setupName[locale]}</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        maxLength={SETUP_NAME_MAX}
        accessibilityLabel={s.setupName[locale]}
        placeholder={s.setupName[locale]}
        placeholderTextColor={c.textMuted}
        style={[type.body, styles.input]}
      />
      <Text style={[type.body, styles.paper]}>{s.players[locale]}</Text>
      <View style={styles.row}>
        <IconTap glyph="−" label={s.fewer[locale]} onPress={() => resize(players - 1)} disabled={players <= MIN_PLAYERS} />
        <Text style={[type.title, styles.paper, styles.count]} accessibilityLiveRegion="polite">{num(players, locale)}</Text>
        <IconTap glyph="+" label={s.more[locale]} onPress={() => resize(players + 1)} disabled={players >= MAX_PLAYERS} />
      </View>
      <Key
        label={s.next[locale]}
        disabled={!cleanName(name)}
        onPress={() =>
          onNext({
            ...setup,
            name: cleanName(name),
            players,
            // A new count starts from Party for that many players; an unchanged count keeps the host's cards.
            roles: players === setup.players ? setup.roles : (appSetup('party', players) ?? ({} as RoleCounts)),
          })
        }
      />
      <Key label={s.back[locale]} variant="quiet" onPress={onBack} />
    </ScrollView>
  );
}

/** Import (spec "Import"): paste a setup file, see a preview, then add it. */
function ImportStep({ locale, table, mode, onBack, onAdd }: { locale: Locale; table: number; mode: ModeChoice; onBack: () => void; onAdd: (s: SavedSetup) => void }) {
  const [text, setText] = useState('');
  const [id] = useState(newId);
  const result = text.trim() ? fromFile(text, id) : null;
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text accessibilityRole="header" style={[type.title, styles.paper]}>{s.importSetup[locale]}</Text>
      <Text style={[type.body, styles.muted]}>{s.importHint[locale]}</Text>
      <OpenFileKey locale={locale} onText={setText} />
      <TextInput
        value={text}
        onChangeText={setText}
        multiline
        accessibilityLabel={s.importHint[locale]}
        placeholderTextColor={c.textMuted}
        style={[type.label, styles.input, styles.paste]}
      />
      {result && !result.ok && <Text style={[type.body, styles.warn]}>{(result.reason === 'newer-version' ? s.importNewer : s.importBad)[locale]}</Text>}
      {result?.ok && (
        <>
          <Text style={[type.key, styles.warn]}>{s.preview[locale]}</Text>
          <PaperCard>
            <Text style={[type.key, styles.ink]}>{result.setup.name}</Text>
            <Text style={[type.label, styles.ink]}>{playerCountLabel(result.setup.players, locale)}</Text>
            {Object.entries(result.setup.roles).map(([r, n]) =>
              n ? (
                <Text key={r} style={[type.body, styles.ink]}>
                  {`${isRoleId(r) ? ROLE_CATALOG[r].name[locale] : (result.setup.customCards.find((cc) => cc.id === r)?.name[locale] ?? r)} × ${num(n, locale)}`}
                </Text>
              ) : null,
            )}
          </PaperCard>
          {setupChecks(result.setup, table, mode).map((p, i) => (
            <Text key={i} style={[type.label, styles.warn]}>{libraryProblemText(p, locale)}</Text>
          ))}
          <Key label={s.addToLibrary[locale]} onPress={() => onAdd(result.setup)} />
        </>
      )}
      <Key label={s.back[locale]} variant="quiet" onPress={onBack} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.wall },
  content: { padding: space[4], gap: space[3], paddingBottom: space[6] },
  paper: { color: c.paper },
  muted: { color: c.textMuted },
  warn: { color: c.marigold },
  ink: { color: c.ink },
  grow: { flex: 1 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space[2] },
  small: { minWidth: minTap * 2.5 },
  count: { minWidth: minTap, textAlign: 'center' },
  item: { gap: space[2], padding: space[3], borderRadius: radius.switch, borderWidth: stroke.detail, borderColor: c.paper },
  input: { minHeight: minTap, borderWidth: stroke.control, borderColor: c.ink, borderRadius: radius.switch, backgroundColor: c.paper, color: c.ink, paddingHorizontal: space[3] },
  paste: { minHeight: minTap * 3, paddingVertical: space[2], textAlignVertical: 'top' },
});
