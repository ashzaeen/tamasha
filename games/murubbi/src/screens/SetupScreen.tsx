import type { Locale } from '@tamasha/core';
import { AvatarButton, Chip, ChipRow, colors, IconKey, Key, minTap, photosSupported, radius, Sheet, space, stroke, type } from '@tamasha/ui';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { copy } from '../copy';
import { PRESETS } from '../engine';
import { MAX_NAME, MAX_PLAYERS, mergeChanges, previewSettings, removeRow, setRowAvatar, setupProblems, type SetupDraft } from '../flow/setup';
import { cycleAvatar, forgetSetup, recallAvatars, saveSetup, type Memory } from '../flow/memory';
import { selfieKey, type Selfies } from '../flow/selfies';
import { Selfie } from '../ui/avatars';
import { CustomCards } from './CustomCards';
import { SelfiesSheet } from './SelfiesSheet';
import { SettingsPanel } from './SettingsPanel';
import { Stage } from '../ui/Stage';

const c = colors('blackout');

export interface SetupScreenProps {
  locale: Locale;
  draft: SetupDraft;
  onChange: (next: SetupDraft) => void;
  onStart: () => void;
  onExit: () => void;
  onHowToPlay: () => void;
  /** Saved groups and setups on this phone. */
  memory: Memory;
  onMemory: (fn: (m: Memory) => Memory) => void;
  /** Everyone's phones is offered only when the app gives the game rooms. */
  ownPhones: boolean;
  /** The engine's reason, if starting failed. */
  error: string | null;
  /** One phone's selfies by name (DECISIONS #35); kept outside the draft so nothing saves them. */
  selfies?: Selfies;
  onSelfie?: (name: string, uri: string | null) => void;
}

/**
 * Spec, "Screen flow (one phone)" step 1 and "Settings screen": pick the
 * phones, the deck language (every game), a preset and type the names.
 */
export function SetupScreen({ locale, draft, onChange, onStart, onExit, onHowToPlay, memory, onMemory, ownPhones, error, selfies = {}, onSelfie }: SetupScreenProps) {
  const own = draft.mode === 'own-phones';
  const L = (t: { bn: string; en: string }) => t[locale];
  const problems = setupProblems(draft);
  const set = (patch: Partial<SetupDraft>) => onChange({ ...draft, ...patch });
  const setName = (i: number, name: string) => set({ names: draft.names.map((n, j) => (j === i ? name : n)) });
  const removeName = (i: number) => onChange(removeRow(draft, i));
  const pickAvatar = (i: number) => onChange(setRowAvatar(draft, i, cycleAvatar(draft.avatars[i] ?? null, draft.avatars.filter((_, j) => j !== i))));
  const first = problems[0];
  const [sheet, setSheet] = useState(false);
  const [cards, setCards] = useState(false);
  const [selfieSheet, setSelfieSheet] = useState(false);
  // Selfies stay on one phone: on everyone's phones they would have to travel to the others.
  const canSelfie = photosSupported && !own && !!onSelfie;
  const [setupName, setSetupName] = useState('');

  return (
    <Stage
      eyebrow={L(copy.gameName)}
      corner={<IconKey icon="back" accessibilityLabel={L(copy.back)} onPress={onExit} tone="dark" />}
      footer={
        <>
          {first || error ? (
            <Text style={styles.problem} accessibilityLiveRegion="polite">
              {first ? L(copy.problem[first]) : L(copy.startFailed)}
            </Text>
          ) : null}
          <Key label={L(copy.start)} variant="start" size="wide" onPress={onStart} disabled={problems.length > 0} />
        </>
      }
    >
      <Text accessibilityRole="header" style={styles.title}>
        {L(copy.setupTitle)}
      </Text>
      <Key label={L(copy.howToPlay)} variant="quiet" onPress={onHowToPlay} />

      <Section label={L(copy.modeLabel)}>
        <ChipRow>
          <Chip label={L(copy.modeOne)} selected={draft.mode === 'one-phone'} onPress={() => set({ mode: 'one-phone' })} />
          {ownPhones ? (
            <Chip label={L(copy.modeOwn)} selected={own} onPress={() => set({ mode: 'own-phones' })} />
          ) : (
            <Chip label={L(copy.modeOwnSoon)} selected={false} disabled />
          )}
        </ChipRow>
      </Section>

      <Section label={L(copy.deckLabel)} hint={L(copy.deckHint)}>
        <ChipRow>
          <Chip label={L(copy.deckBn)} selected={draft.deckLanguage === 'bn'} onPress={() => set({ deckLanguage: 'bn' })} />
          <Chip label={L(copy.deckEn)} selected={draft.deckLanguage === 'en'} onPress={() => set({ deckLanguage: 'en' })} />
        </ChipRow>
      </Section>

      <Section label={L(copy.presetLabel)}>
        <ChipRow>
          {PRESETS.map((p) => (
            <Chip
              key={p.id}
              label={L(copy.presets[p.id])}
              accessibilityLabel={`${L(copy.presets[p.id])}: ${L(p.summary)}`}
              selected={draft.preset === p.id}
              onPress={() => set({ preset: p.id, changes: {} })}
            />
          ))}
        </ChipRow>
        <Text style={styles.hint}>{L(PRESETS.find((p) => p.id === draft.preset)?.summary ?? PRESETS[0]!.summary)}</Text>
        {memory.setups.length > 0 ? (
          <>
            <Text style={styles.hint}>{L(copy.savedSetups)}</Text>
            <ChipRow>
              {memory.setups.map((st) => (
                <Chip key={st.name} label={st.name} selected={false} onPress={() => set({ preset: st.preset, changes: st.changes })} />
              ))}
            </ChipRow>
          </>
        ) : null}
        <Key label={L(copy.moreSettings)} variant="quiet" onPress={() => setSheet(true)} />
        <Key
          label={`${L(copy.customCards)} · ${L(copy.customCount(draft.customPrompts.length, draft.customAnswers.length))}`}
          variant="quiet"
          onPress={() => setCards(true)}
        />
      </Section>

      {own ? (
        <Section label={L(copy.yourName)} hint={L(copy.hostNameHint)}>
          <TextInput
            value={draft.names[0] ?? ''}
            onChangeText={(t) => setName(0, t)}
            placeholder={L(copy.yourName)}
            placeholderTextColor={c.tinLight}
            accessibilityLabel={L(copy.yourName)}
            maxLength={MAX_NAME}
            autoCapitalize="words"
            autoCorrect={false}
            style={styles.input}
          />
        </Section>
      ) : (
      <Section label={L(copy.playersLabel)} hint={`${L(copy.playersHint)} ${L(copy.avatarHint)}`}>
        {memory.groups.length > 0 ? (
          <>
            <Text style={styles.hint}>{L(copy.lastGroups)}</Text>
            <ChipRow>
              {memory.groups.map((g) => (
                <Chip key={g.join('|')} label={g.join(', ')} selected={false} onPress={() => set({ names: [...g], avatars: recallAvatars(memory, g) })} />
              ))}
            </ChipRow>
          </>
        ) : null}
        {draft.names.map((name, i) => (
          <View key={i} style={styles.nameRow}>
            <AvatarButton
              id={draft.avatars[i] ?? null}
              onPress={() => pickAvatar(i)}
              accessibilityLabel={L(copy.avatarKey(name.trim() || L(copy.namePlaceholder(i + 1)), draft.avatars[i] ? copy.avatars[draft.avatars[i]!] : null))}
            />
            {canSelfie && selfies[selfieKey(name)] ? <Selfie uri={selfies[selfieKey(name)]!} size={minTap} /> : null}
            <TextInput
              value={name}
              onChangeText={(t) => setName(i, t)}
              placeholder={L(copy.namePlaceholder(i + 1))}
              placeholderTextColor={c.tinLight}
              accessibilityLabel={L(copy.nameLabel(i + 1))}
              maxLength={MAX_NAME}
              autoCapitalize="words"
              autoCorrect={false}
              returnKeyType="next"
              style={styles.input}
            />
            {draft.names.length > 3 ? (
              <IconKey icon="close" accessibilityLabel={L(copy.removePlayer(name || L(copy.namePlaceholder(i + 1))))} onPress={() => removeName(i)} tone="dark" />
            ) : null}
          </View>
        ))}
        {draft.names.length < MAX_PLAYERS ? (
          <Key label={`+ ${L(copy.addPlayer)}`} variant="quiet" onPress={() => set({ names: [...draft.names, ''], avatars: [...draft.names.map((_, j) => draft.avatars[j] ?? null), null] })} />
        ) : null}
        {canSelfie ? <Key label={L(copy.selfiesKey)} variant="quiet" onPress={() => setSelfieSheet(true)} /> : null}
      </Section>
      )}
      {canSelfie && onSelfie ? (
        <Sheet visible={selfieSheet} onClose={() => setSelfieSheet(false)} title={L(copy.selfiesHead)} closeLabel={L(copy.done)}>
          <SelfiesSheet locale={locale} names={draft.names} selfies={selfies} onSelfie={onSelfie} />
          <Key label={L(copy.done)} variant="ready" onPress={() => setSelfieSheet(false)} />
        </Sheet>
      ) : null}
      <Sheet visible={cards} onClose={() => setCards(false)} title={L(copy.customCards)} closeLabel={L(copy.done)}>
        <CustomCards
          locale={locale}
          prompts={draft.customPrompts}
          answers={draft.customAnswers}
          onChange={({ prompts, answers }) => set({ customPrompts: prompts, customAnswers: answers })}
        />
        <Key label={L(copy.done)} variant="ready" onPress={() => setCards(false)} />
      </Sheet>
      <Sheet visible={sheet} onClose={() => setSheet(false)} title={L(copy.moreSettings)} closeLabel={L(copy.done)}>
        <SettingsPanel
          locale={locale}
          settings={previewSettings(draft)}
          hide={['deckLanguage']}
          onChange={(patch) => set({ changes: mergeChanges(draft.changes, patch) })}
        />
        <View style={styles.nameRow}>
          <TextInput
            value={setupName}
            onChangeText={setSetupName}
            placeholder={L(copy.setupNamePlaceholder)}
            placeholderTextColor={c.tinLight}
            accessibilityLabel={L(copy.setupName)}
            maxLength={24}
            style={[styles.input, styles.inputSmall]}
          />
          <Key
            label={L(copy.saveSetup)}
            variant="primary"
            disabled={!setupName.trim()}
            onPress={() => {
              onMemory((m) => saveSetup(m, { name: setupName, preset: draft.preset, changes: draft.changes }));
              setSetupName('');
            }}
          />
        </View>
        {memory.setups.length > 0 ? (
          <ChipRow>
            {memory.setups.map((st) => (
              <Chip key={st.name} label={`✕ ${st.name}`} accessibilityLabel={L(copy.forget(st.name))} selected={false} onPress={() => onMemory((m) => forgetSetup(m, st.name))} />
            ))}
          </ChipRow>
        ) : null}
        <Key label={L(copy.done)} variant="ready" onPress={() => setSheet(false)} />
      </Sheet>
    </Stage>
  );
}

function Section({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.label}>
        {label}
      </Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  title: { ...type.headline, color: c.paper },
  section: { gap: space[2] },
  label: { ...type.title, color: c.paper },
  hint: { ...type.body, color: c.textMuted },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  input: {
    ...type.title,
    flex: 1,
    minWidth: 0,
    width: '100%',
    minHeight: minTap + space[2],
    paddingHorizontal: space[3],
    color: c.ink,
    backgroundColor: c.paper,
    borderWidth: stroke.control,
    borderColor: c.ink,
    borderRadius: radius.small,
  },
  inputSmall: { ...type.body, minHeight: minTap },
  problem: { ...type.body, color: c.marigold, textAlign: 'center' },
});
