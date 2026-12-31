import { Avatar, colors, drop, isAvatarId, minTap, radius, space, stroke, type } from '@tamasha/ui';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export const c = colors('blackout');

/** Paper card with an ink outline and a hard drop (design system: flat fills, hard drops). */
/**
 * The avatar a player picked on the join page (DECISIONS #38), or nothing when they have none
 * (one phone, or an older join page). Decorative: the name beside it is what is read aloud.
 */
export function PlayerAvatar({ avatar, size = space[5] }: { avatar: string | undefined; size?: number }) {
  return isAvatarId(avatar) ? <Avatar id={avatar} size={size} /> : null;
}

export function PaperCard({ children, tone = 'paper' }: { children: ReactNode; tone?: 'paper' | 'marigold' }) {
  return (
    <View style={styles.cardWrap}>
      <View style={styles.cardDrop} />
      <View style={[styles.card, { backgroundColor: tone === 'paper' ? c.paper : c.marigold }]}>{children}</View>
    </View>
  );
}

/** Small square control for lists (remove, minus, plus). Always at least 44px. */
export function IconTap({ glyph, label, onPress, disabled, tone = 'paper' }: { glyph: string; label: string; onPress: () => void; disabled?: boolean; tone?: 'paper' | 'ink' }) {
  const fg = tone === 'paper' ? c.paper : c.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={space[1]}
      style={({ pressed }) => [styles.iconTap, { borderColor: fg, opacity: disabled ? 0.4 : 1, transform: [{ translateY: pressed ? 2 : 0 }] }]}
    >
      <Text style={[type.key, { color: fg }]}>{glyph}</Text>
    </Pressable>
  );
}

/** A plain on/off row. The whole row is the target. */
export function ToggleRow({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      style={styles.toggleRow}
    >
      <Text style={[type.body, styles.toggleLabel]}>{label}</Text>
      <View style={[styles.track, { backgroundColor: value ? c.teal : c.brick }]}>
        <View style={[styles.knob, { alignSelf: value ? 'flex-end' : 'flex-start' }]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cardWrap: { position: 'relative', marginBottom: drop.paste },
  cardDrop: { position: 'absolute', left: drop.paste, right: -drop.paste, top: drop.paste, bottom: -drop.paste, backgroundColor: c.ink, borderRadius: radius.card },
  card: { borderWidth: stroke.control, borderColor: c.ink, borderRadius: radius.card, padding: space[4], gap: space[3] },
  iconTap: {
    minWidth: minTap,
    minHeight: minTap,
    borderRadius: radius.small,
    borderWidth: stroke.detail,
    borderColor: c.paper,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleRow: { minHeight: minTap, flexDirection: 'row', alignItems: 'center', gap: space[3] },
  toggleLabel: { flex: 1, color: c.paper },
  track: { width: minTap + space[3], height: minTap - space[3], borderRadius: radius.round, borderWidth: stroke.detail, borderColor: c.ink, padding: space[1], justifyContent: 'center' },
  knob: { width: minTap - space[5], height: minTap - space[5], borderRadius: radius.round, backgroundColor: c.paper, borderWidth: stroke.detail, borderColor: c.ink },
});
