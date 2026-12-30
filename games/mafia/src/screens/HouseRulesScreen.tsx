import type { Locale, PlayMode } from '@tamasha/core';
import { Key, minTap, radius, space, stroke, type } from '@tamasha/ui';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { HouseRules } from '../engine';
import { DISCUSSION_MINUTES, rowsFor, setMinutes, setRule } from '../flow/houseRules';
import { cleanPin, isValidPin, PIN_LENGTH } from '../flow/pin';
import { num, s } from '../strings';
import { c, IconTap } from './parts';

export interface HouseRulesScreenProps {
  locale: Locale;
  mode: PlayMode;
  /** Only a human host sets a PIN (spec Setup step 4). Default true. */
  needsPin?: boolean;
  rules: HouseRules;
  onRules: (rules: HouseRules) => void;
  pin: string;
  onPin: (pin: string) => void;
  onNext: () => void;
  onBack: () => void;
}

/** Setup step 4 / Screen flows 3: house rules and the host PIN. */
export function HouseRulesScreen({ locale, mode, needsPin = true, rules, onRules, pin, onPin, onNext, onBack }: HouseRulesScreenProps) {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text accessibilityRole="header" style={[type.title, styles.paper]}>
        {s.rulesTitle[locale]}
      </Text>

      {rowsFor(mode).map((row) => (
        <View key={row.key} style={styles.row}>
          <Text style={[type.body, styles.paper]}>{row.label[locale]}</Text>
          <View style={styles.options} accessibilityRole="radiogroup" accessibilityLabel={row.label[locale]}>
            {row.options.map((opt) => {
              const picked = rules[row.key] === opt.value;
              return (
                <Pressable
                  key={String(opt.value)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: picked }}
                  onPress={() => onRules(setRule(rules, row.key, opt.value as never))}
                  style={[styles.chip, picked ? styles.chipOn : styles.chipOff]}
                >
                  <Text style={[type.label, { color: picked ? c.ink : c.paper }]}>{opt.label[locale]}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}

      <View style={styles.row}>
        <Text style={[type.body, styles.paper]}>{s.discussion[locale]}</Text>
        <View style={styles.stepper}>
          <IconTap glyph="−" label={s.less[locale]} onPress={() => onRules(setMinutes(rules, rules.discussionMinutes - 1))} disabled={rules.discussionMinutes <= DISCUSSION_MINUTES.min} />
          <Text style={[type.title, styles.paper, styles.minutes]} accessibilityLiveRegion="polite">
            {`${num(rules.discussionMinutes, locale)} ${s.minutes[locale]}`}
          </Text>
          <IconTap glyph="+" label={s.moreTime[locale]} onPress={() => onRules(setMinutes(rules, rules.discussionMinutes + 1))} disabled={rules.discussionMinutes >= DISCUSSION_MINUTES.max} />
        </View>
      </View>

      {needsPin && (<View style={styles.row}>
        <Text style={[type.body, styles.paper]}>{s.pinTitle[locale]}</Text>
        <Text style={[type.label, styles.muted]}>{s.pinHint[locale]}</Text>
        <TextInput
          value={pin}
          onChangeText={(t) => onPin(cleanPin(t))}
          keyboardType="number-pad"
          secureTextEntry
          maxLength={PIN_LENGTH}
          accessibilityLabel={s.pinTitle[locale]}
          style={[type.title, styles.pin]}
        />
      </View>)}

      <Key label={s.deal[locale]} variant="start" onPress={onNext} disabled={needsPin && !isValidPin(pin)} />
      <Key label={s.back[locale]} variant="quiet" onPress={onBack} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.wall },
  content: { padding: space[4], gap: space[4], paddingBottom: space[6] },
  paper: { color: c.paper },
  muted: { color: c.textMuted },
  row: { gap: space[2] },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  chip: { minHeight: minTap, paddingHorizontal: space[3], borderRadius: radius.round, borderWidth: stroke.detail, justifyContent: 'center' },
  chipOn: { backgroundColor: c.teal, borderColor: c.ink },
  chipOff: { borderColor: c.paper, borderStyle: 'dashed' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: space[4] },
  minutes: { minWidth: minTap * 2, textAlign: 'center' },
  pin: {
    minHeight: minTap + space[3],
    width: minTap * 3,
    borderWidth: stroke.control,
    borderColor: c.ink,
    borderRadius: radius.switch,
    backgroundColor: c.paper,
    color: c.ink,
    textAlign: 'center',
    letterSpacing: space[2],
  },
});
