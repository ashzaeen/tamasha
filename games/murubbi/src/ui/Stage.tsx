import { colors, Sky, SKY_SIZE, space, type, Wall } from '@tamasha/ui';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const c = colors('blackout');

export interface StageProps {
  /** Small line at the top, e.g. "Round 3". */
  eyebrow?: string;
  /** Right side of the top bar: the menu key. */
  corner?: ReactNode;
  children: ReactNode;
  /** The one primary key and anything that must stay in reach of the thumb. */
  footer?: ReactNode;
  /** Turn off scrolling when the body must not move (hold-to-see). */
  scroll?: boolean;
  /** Arrival screens (lobby, end) get the sky over the wall; working screens stay on the plain wall. */
  scene?: boolean;
  /** Use the whole width (the TV's two columns) instead of a phone-wide column. */
  wide?: boolean;
}

/**
 * A working screen: the plain wall, a top bar, the body and a footer in
 * thumb reach (design system: working screens stay calm on the wall).
 */
export function Stage({ eyebrow, corner, children, footer, scroll = true, scene = false, wide = false }: StageProps) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {scene ? (
          <>
            <Sky width={width} />
            <Wall width={width} height={Math.max(0, height - (width * SKY_SIZE.height) / SKY_SIZE.width)} seed={7} ledge />
          </>
        ) : (
          <Wall width={width} height={height} seed={7} />
        )}
      </View>
      <View style={[styles.top, { paddingTop: insets.top + space[2] }]}>
        <Text style={styles.eyebrow} numberOfLines={1}>
          {eyebrow ?? ''}
        </Text>
        {corner}
      </View>
      {scroll ? (
        <ScrollView style={styles.fill} contentContainerStyle={[styles.body, wide && styles.wide]} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.fill, styles.body, wide && styles.wide]}>{children}</View>
      )}
      {footer ? <View style={[styles.footer, { paddingBottom: insets.bottom + space[4] }]}>{footer}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.wall },
  fill: { flex: 1 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space[4],
    paddingBottom: space[2],
    gap: space[3],
  },
  eyebrow: { ...type.body, color: c.textMuted, flexShrink: 1 },
  body: { paddingHorizontal: space[4], paddingBottom: space[5], gap: space[4], width: '100%', maxWidth: 560, alignSelf: 'center' },
  wide: { maxWidth: undefined },
  footer: { paddingHorizontal: space[4], paddingTop: space[2], gap: space[3], width: '100%', maxWidth: 560, alignSelf: 'center' },
});
