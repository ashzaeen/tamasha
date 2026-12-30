import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, drop, minTap, pressSink, radius, space, stroke, type } from './tokens';

export type KeyVariant = 'primary' | 'start' | 'ready' | 'quiet';

export interface KeyProps {
  label: string;
  onPress: () => void;
  /** primary (marigold): the next step, one per screen. start (sindoor): begins a round. ready (teal): confirms. quiet (dashed): back out. */
  variant?: KeyVariant;
  disabled?: boolean;
  /** Spoken label when it differs from the visible one. */
  accessibilityLabel?: string;
}

const c = colors('blackout');

const fill: Record<KeyVariant, { bg: string; fg: string }> = {
  primary: { bg: c.marigold, fg: c.ink },
  start: { bg: c.sindoor, fg: c.paperBright },
  ready: { bg: c.teal, fg: c.ink },
  quiet: { bg: 'transparent', fg: c.paper },
};

/** A chunky key with an ink border and a hard drop. Pressing sinks it (design system, Buttons). */
export function Key({ label, onPress, variant = 'primary', disabled, accessibilityLabel }: KeyProps) {
  const { bg, fg } = fill[variant];
  const quiet = variant === 'quiet';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={styles.hit}
    >
      {({ pressed }) => (
        <View style={[styles.wrap, { opacity: disabled ? 0.5 : 1 }]}>
          {!quiet && <View style={[styles.drop, { top: drop.paste }]} />}
          <View
            style={[
              styles.face,
              {
                backgroundColor: bg,
                borderStyle: quiet ? 'dashed' : 'solid',
                borderColor: quiet ? c.paper : c.ink,
                transform: [{ translateY: pressed && !quiet ? pressSink : 0 }],
              },
            ]}
          >
            <Text style={[type.key, { color: fg }]}>{label}</Text>
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hit: { minHeight: minTap + drop.paste, alignSelf: 'stretch' },
  wrap: { position: 'relative' },
  drop: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: -drop.paste,
    backgroundColor: c.ink,
    borderRadius: radius.switch,
  },
  face: {
    minHeight: minTap + space[3],
    paddingHorizontal: space[5],
    paddingVertical: space[2],
    borderWidth: stroke.control,
    borderRadius: radius.switch,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
