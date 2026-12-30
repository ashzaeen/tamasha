import type { Locale } from '@tamasha/core';
import { Chip, ChipRow, colors, space, type } from '@tamasha/ui';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { copy } from '../copy';
import { PRESETS, type DeepPartial, type MurubbiSettings, type PresetId } from '../engine';
import { SECTIONS, visibleRows } from '../flow/settings-rows';

const c = colors('blackout');

export interface SettingsPanelProps {
  locale: Locale;
  settings: MurubbiSettings;
  onChange: (patch: DeepPartial<MurubbiSettings>) => void;
  /** Mid-game: mode and language are locked (spec, "Settings screen"). */
  midGame?: boolean;
  /** Rows the caller shows elsewhere (setup shows the language up top). */
  hide?: readonly string[];
  /** Mid-game: presets sit at the top (spec, "Settings screen"); setup shows its own. */
  onPreset?: (id: PresetId) => void;
}

/** Spec, "Settings screen": Cards, Rounds, Twists and Room, every choice one tap. Sits on a paper Sheet. */
export function SettingsPanel({ locale, settings, onChange, midGame = false, hide = [], onPreset }: SettingsPanelProps) {
  const all = visibleRows(settings).filter((r) => !hide.includes(r.id));
  const { height } = useWindowDimensions();
  return (
    <ScrollView style={{ maxHeight: height * 0.62 }} contentContainerStyle={styles.panel}>
      {onPreset ? (
        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.section_}>
            {copy.presetLabel[locale]}
          </Text>
          <ChipRow>
            {PRESETS.map((p) => (
              <Chip
                key={p.id}
                label={copy.presets[p.id][locale]}
                accessibilityLabel={`${copy.presets[p.id][locale]}: ${p.summary[locale]}`}
                selected={false}
                onPress={() => onPreset(p.id)}
              />
            ))}
          </ChipRow>
        </View>
      ) : null}
      {SECTIONS.map((section) => {
        const rows = all.filter((r) => r.section === section.id);
        if (rows.length === 0) return null;
        return (
          <View key={section.id} style={styles.section}>
            <Text accessibilityRole="header" style={styles.section_}>
              {section.label[locale]}
            </Text>
            {rows.map((row) => {
              const locked = midGame && row.lockedMidGame;
              return (
                <View key={row.id} style={styles.row}>
                  <Text style={styles.label}>{row.label[locale]}</Text>
                  <ChipRow>
                    {row.choices.map((choice, i) => {
                      const on = choice.on(settings);
                      return (
                        <Chip
                          key={i}
                          label={choice.label[locale]}
                          accessibilityLabel={`${row.label[locale]}: ${choice.label[locale]}`}
                          selected={on}
                          disabled={locked}
                          onPress={() => (row.multi || !on ? onChange(choice.patch) : undefined)}
                        />
                      );
                    })}
                  </ChipRow>
                </View>
              );
            })}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  panel: { gap: space[4] },
  section: { gap: space[3] },
  section_: { ...type.title, color: c.sindoor },
  row: { gap: space[1] },
  label: { ...type.body, color: c.ink },
});
