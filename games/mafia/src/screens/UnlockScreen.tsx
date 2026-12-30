import type { Locale } from '@tamasha/core';
import { Key, minTap, radius, space, stroke, type } from '@tamasha/ui';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { PIN_RESET_HOLD_MS } from '../flow/lock';
import { cleanPin, isValidPin, PIN_LENGTH, pinMatches } from '../flow/pin';
import { s } from '../strings';
import { c } from './parts';

export interface UnlockScreenProps {
  locale: Locale;
  pin: string;
  onUnlock: () => void;
  /** A forgotten PIN was reset by a long hold (spec "Host mode"). The caller saves it and warns the table. */
  onPinReset?: (newPin: string) => void;
  /** Back out without unlocking (host tools opened from the table-safe day screen). */
  onCancel?: () => void;
}

/**
 * The host unlocks with the PIN: after the deal (Dealing on one phone, step 5),
 * and whenever the screen locked (Host mode: closed or left idle).
 */
export function UnlockScreen({ locale, pin, onUnlock, onPinReset, onCancel }: UnlockScreenProps) {
  const [attempt, setAttempt] = useState('');
  const [wrong, setWrong] = useState(false);
  const [mode, setMode] = useState<'enter' | 'new'>('enter');
  const [fresh, setFresh] = useState('');

  const tryUnlock = () => {
    if (pinMatches(pin, attempt)) onUnlock();
    else {
      setWrong(true);
      setAttempt('');
    }
  };

  if (mode === 'new') {
    return (
      <View style={styles.screen}>
        <Text accessibilityRole="header" style={[type.title, styles.paper]}>
          {s.newPinTitle[locale]}
        </Text>
        <TextInput
          value={fresh}
          onChangeText={(t) => setFresh(cleanPin(t))}
          keyboardType="number-pad"
          secureTextEntry
          maxLength={PIN_LENGTH}
          autoFocus
          accessibilityLabel={s.newPinTitle[locale]}
          style={[type.title, styles.pin]}
        />
        <Key label={s.savePin[locale]} onPress={() => onPinReset?.(fresh)} disabled={!isValidPin(fresh)} />
        <Key label={s.cancel[locale]} variant="quiet" onPress={() => setMode('enter')} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Text accessibilityRole="header" style={[type.title, styles.paper]}>
        {s.unlockTitle[locale]}
      </Text>
      <TextInput
        value={attempt}
        onChangeText={(t) => {
          setWrong(false);
          setAttempt(cleanPin(t));
        }}
        onSubmitEditing={tryUnlock}
        keyboardType="number-pad"
        secureTextEntry
        maxLength={PIN_LENGTH}
        autoFocus
        accessibilityLabel={s.pinTitle[locale]}
        style={[type.title, styles.pin]}
      />
      {wrong && (
        <Text accessibilityLiveRegion="assertive" style={[type.label, styles.warn]}>
          {s.wrongPin[locale]}
        </Text>
      )}
      <Key label={s.unlock[locale]} onPress={tryUnlock} disabled={attempt.length < PIN_LENGTH} />
      {onCancel && <Key label={s.cancel[locale]} variant="quiet" onPress={onCancel} />}
      {onPinReset && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={s.forgotPin[locale]}
          delayLongPress={PIN_RESET_HOLD_MS}
          onLongPress={() => setMode('new')}
          style={styles.forgot}
        >
          <Text style={[type.label, styles.muted]}>{s.forgotPin[locale]}</Text>
        </Pressable>
      )}
    </View>
  );
}

/** Everyone sees that the PIN was reset (spec "Host mode"). */
export function PinResetWarning({ locale, onDone }: { locale: Locale; onDone: () => void }) {
  return (
    <View style={styles.screen}>
      <Text accessibilityRole="alert" style={[type.headline, styles.warn]}>
        {s.pinResetWarn[locale]}
      </Text>
      <Text style={[type.body, styles.paper]}>{s.pinResetHint[locale]}</Text>
      <Key label={s.gotIt[locale]} onPress={onDone} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.skyNear, padding: space[4], gap: space[4], justifyContent: 'center', alignItems: 'stretch' },
  paper: { color: c.paper, textAlign: 'center' },
  muted: { color: c.textMuted, textAlign: 'center' },
  warn: { color: c.marigold, textAlign: 'center' },
  forgot: { minHeight: minTap, justifyContent: 'center' },
  pin: {
    alignSelf: 'center',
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
