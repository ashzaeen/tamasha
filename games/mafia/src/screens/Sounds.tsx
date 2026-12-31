import type { Locale } from '@tamasha/core';
import { Key, SwitchPlate, playSound, space, type, type SoundHandle } from '@tamasha/ui';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BOARD_SOUNDS, crossedZero, NIGHT_AMBIENT_VOLUME, nightSound, onNightSound, setNightSound } from '../flow/sounds';
import { s } from '../strings';
import { c } from './parts';

/** The night sound switch, kept in step across screens. */
export function useNightSoundSwitch(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(nightSound());
  useEffect(() => onNightSound(setOn), []);
  return [on, setNightSound];
}

/** Plays the ambient night track while the host's night screen is open and the switch is on (spec "Table rulings": Night sound). */
export function useNightAmbient(active = true): void {
  const [on] = useNightSoundSwitch();
  useEffect(() => {
    if (!active || !on) return;
    const handle: SoundHandle = playSound('night-ambient', { loop: true, volume: NIGHT_AMBIENT_VOLUME });
    return () => handle.stop();
  }, [active, on]);
}

/** Rings the alarm once when a countdown reaches zero (spec "Table rulings": Discussion timer). */
export function useTimeUpAlarm(left: number, active = true): void {
  const previous = useRef<number | null>(null);
  useEffect(() => {
    if (active && crossedZero(previous.current, left)) playSound('time-up');
    previous.current = left;
  }, [left, active]);
}

/** The host's sound effects board (spec "Host screens": Sounds) with the night sound switch. */
export function SoundsBoard({ locale }: { locale: Locale }) {
  const [night, setNight] = useNightSoundSwitch();
  return (
    <View style={styles.board}>
      <Text accessibilityRole="header" style={[type.title, styles.paper]}>{s.soundsTitle[locale]}</Text>
      <View style={styles.row}>
        <Text style={[type.body, styles.paper, styles.grow]}>{s.nightSound[locale]}</Text>
        <SwitchPlate value={night} onValueChange={setNight} labelOn={s.nightSoundOn[locale]} labelOff={s.nightSoundOff[locale]} accessibilityLabel={s.nightSound[locale]} />
      </View>
      <View style={styles.keys}>
        {BOARD_SOUNDS.map((b) => (
          <Key key={b.id} label={b.label[locale]} variant="quiet" onPress={() => playSound(b.id)} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  board: { gap: space[3] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  grow: { flex: 1 },
  keys: { gap: space[2] },
  paper: { color: c.paper },
});
