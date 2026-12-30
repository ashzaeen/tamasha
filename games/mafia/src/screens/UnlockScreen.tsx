import type { Locale } from '@tamasha/core';
import { Key, minTap, radius, space, stroke, type } from '@tamasha/ui';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { cleanPin, PIN_LENGTH, pinMatches } from '../flow/pin';
import { s } from '../strings';
import { c } from './parts';

/** The phone reaches the host and unlocks with the PIN (Dealing on one phone, step 5). */
export function UnlockScreen({ locale, pin, onUnlock }: { locale: Locale; pin: string; onUnlock: () => void }) {
  const [attempt, setAttempt] = useState('');
  const [wrong, setWrong] = useState(false);
  const tryUnlock = () => {
    if (pinMatches(pin, attempt)) onUnlock();
    else {
      setWrong(true);
      setAttempt('');
    }
  };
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
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.skyNear, padding: space[4], gap: space[4], justifyContent: 'center', alignItems: 'stretch' },
  paper: { color: c.paper, textAlign: 'center' },
  warn: { color: c.marigold, textAlign: 'center' },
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
