import type { Locale, LocalizedText } from '@tamasha/core';
import { colors, fonts, radius, spring, stroke, timing, type } from '@tamasha/ui';
import { memo, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import { a11y, homeText } from './strings';
import { Press } from './press';

const c = colors('blackout');

/** Lay a phrase down in hard drops: ink, then a colour, then the face (no soft shadows). */
export function DropText({
  children,
  style,
  face,
  drops,
}: {
  children: string;
  style: object;
  face: string;
  drops: readonly { dx: number; dy: number; color: string }[];
}) {
  return (
    <View>
      {[...drops].reverse().map((d) => (
        <Text
          key={`${d.dx}-${d.dy}`}
          aria-hidden
          style={[style, styles.dropLayer, { color: d.color, transform: [{ translateX: d.dx }, { translateY: d.dy }] }]}
        >
          {children}
        </Text>
      ))}
      <Text style={[style, { color: face }]}>{children}</Text>
    </View>
  );
}

/** তামাশা in marigold with a sindoor and an ink drop, and the small paper tag under it. */
export const Logo = memo(function Logo({ locale }: { locale: Locale }) {
  return (
    <View style={styles.logoWrap} accessibilityRole="header">
      <DropText
        style={[locale === 'bn' ? type.logo : type.logoEn, styles.logoText]}
        face={c.marigold}
        drops={[
          { dx: 3, dy: 3, color: c.sindoor },
          { dx: 6, dy: 6, color: c.ink },
        ]}
      >
        {homeText.logo[locale]}
      </DropText>
      <View style={styles.tag}>
        <Text style={styles.tagText}>{homeText.tag[locale]}</Text>
      </View>
    </View>
  );
});

/** The বাং | EN switch: a paper pill with a sindoor knob that springs to the chosen side. */
export const LangSwitch = memo(function LangSwitch({ locale, onChange }: { locale: Locale; onChange: (l: Locale) => void }) {
  const reduced = useReducedMotion();
  const x = useSharedValue(locale === 'bn' ? 0 : 1);
  useEffect(() => {
    const to = locale === 'bn' ? 0 : 1;
    x.value = reduced ? withTiming(to, timing.fade) : withSpring(to, spring.release);
  }, [locale, reduced, x]);
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * (SEG_W + 2) }] }));
  const option = (l: Locale, label: string, spoken: LocalizedText) => (
    <Press
      key={l}
      onPress={() => onChange(l)}
      label={spoken[locale]}
      role="radio"
      selected={locale === l}
      checked={locale === l}
      sink={0}
      haptic="select"
      // Out to 48 board units (44px on a 360-wide phone), never over the other half.
      hitSlop={l === 'bn' ? { left: 8, top: 4, bottom: 4 } : { right: 8, top: 4, bottom: 4 }}
      style={styles.langHit}
    >
      <Text style={[styles.langText, { color: locale === l ? c.paperBright : c.ink }]}>{label}</Text>
    </Press>
  );
  return (
    <View style={styles.dropWrap}>
      <View style={[styles.pillDrop, { borderRadius: radius.round }]} />
      <View style={styles.lang} accessibilityRole="radiogroup" accessibilityLabel={a11y.language[locale]}>
        <Animated.View style={[styles.langKnob, knob]} />
        {option('bn', 'বাং', a11y.bangla)}
        {option('en', 'EN', a11y.english)}
      </View>
    </View>
  );
});

/**
 * Family friendly, as a little Dhaka switch plate: the rocker's position and the
 * word both show the state, never colour alone (design system, Controls).
 * A compact, sideways take on @tamasha/ui SwitchPlate: the full plate is too tall
 * for the header (it would cover the crow and the wheel). TODO(ui): a compact SwitchPlate variant.
 */
export const FamilySwitch = memo(function FamilySwitch({ on, locale, onChange }: { on: boolean; locale: Locale; onChange: (on: boolean) => void }) {
  const reduced = useReducedMotion();
  const p = useSharedValue(on ? 0 : 1);
  useEffect(() => {
    p.value = reduced ? withTiming(on ? 0 : 1, timing.fade) : withSpring(on ? 0 : 1, spring.release);
  }, [on, p, reduced]);
  const rocker = useAnimatedStyle(() => ({ transform: [{ translateY: p.value * ROCKER_TRAVEL }] }));
  const onStyle = useAnimatedStyle(() => ({ opacity: 1 - p.value }));
  const offStyle = useAnimatedStyle(() => ({ opacity: p.value }));
  return (
    <Press
      onPress={() => onChange(!on)}
      label={a11y.family[locale]}
      role="switch"
      checked={on}
      haptic="select"
      hitSlop={{ top: 4, bottom: 4 }}
      style={styles.dropWrap}
    >
      <View style={[styles.pillDrop, { borderRadius: 12 }]} />
      <View style={styles.plate}>
        <View style={styles.slot}>
          <Animated.View style={[styles.rocker, rocker]}>
            <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: c.teal }, onStyle]} />
            <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: c.sindoor }, offStyle]} />
          </Animated.View>
        </View>
        <View>
          <Text style={styles.plateLabel}>{homeText.family[locale]}</Text>
          <Text style={[styles.plateState, { color: on ? c.ink : c.sindoor }]}>
            {(on ? homeText.familyOn : homeText.familyOff)[locale]}
          </Text>
        </View>
      </View>
    </Press>
  );
});

/** The teal season chip: shows this season, a tap previews the next. The arrow spins a turn. */
export const SeasonChip = memo(function SeasonChip({ name, locale, onPress }: { name: string; locale: Locale; onPress: () => void }) {
  const reduced = useReducedMotion();
  const turn = useSharedValue(0);
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value * 360}deg` }] }));
  return (
    <Press
      onPress={() => {
        if (!reduced) turn.value = withSpring(Math.round(turn.value) + 1, spring.popIn);
        onPress();
      }}
      label={`${a11y.nextSeason[locale]}: ${name}`}
      haptic="select"
      hitSlop={{ top: 4, bottom: 4 }}
      style={[styles.dropWrap, styles.chipHit]}
    >
      <View style={styles.chip}>
        <Text style={styles.chipText}>{name}</Text>
        <Animated.View style={spin}>
          <Svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke={c.ink} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M20 12a8 8 0 1 1-2.6-5.9" />
            <Path d="M20 4v5h-5" />
          </Svg>
        </Animated.View>
      </View>
    </Press>
  );
});

/** The two square keys top right: packs and settings. */
export const IconKey = memo(function IconKey({ icon, label, onPress }: { icon: 'packs' | 'settings'; label: string; onPress: () => void }) {
  return (
    <Press onPress={onPress} label={label} hitSlop={{ top: 4, bottom: 4, left: 2, right: 2 }}>
      <View style={styles.iconKey}>
        <View style={[StyleSheet.absoluteFill, styles.iconKeyBg]} />
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={c.paper} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          {icon === 'packs' ? (
            <Path d="M4 8h16v12H4zM4 8l2-4h12l2 4M10 12h4" />
          ) : (
            <>
              <Path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
              <Circle cx={16} cy={7} r={2} />
              <Circle cx={8} cy={17} r={2} />
            </>
          )}
        </Svg>
      </View>
    </Press>
  );
});

const SEG_W = 40;
const ROCKER_TRAVEL = 11;

const styles = StyleSheet.create({
  logoWrap: { alignItems: 'flex-start' },
  logoText: { height: 74, includeFontPadding: false },
  dropLayer: { position: 'absolute', left: 0, top: 0 },
  tag: {
    backgroundColor: c.paper,
    borderRadius: radius.round,
    borderWidth: 2,
    borderColor: c.ink,
    paddingHorizontal: 14,
    marginTop: 0,
  },
  tagText: { fontFamily: fonts.display, fontSize: 15, lineHeight: 22, color: c.ink },
  dropWrap: { position: 'relative' },
  pillDrop: { position: 'absolute', left: 0, right: 0, top: 3, bottom: -3, backgroundColor: c.ink },
  lang: {
    flexDirection: 'row',
    gap: 2,
    padding: 2,
    borderRadius: radius.round,
    backgroundColor: c.paper,
    borderWidth: 2,
    borderColor: c.ink,
  },
  langKnob: {
    position: 'absolute',
    left: 2,
    top: 2,
    width: SEG_W,
    height: 26,
    borderRadius: radius.round,
    backgroundColor: c.sindoor,
  },
  // The visible pill is 26px tall; the hit area grows to 44px without moving anything.
  // The visible pill is 26px tall; padding grows the touch area to 44px without moving anything.
  langHit: { width: SEG_W, height: 44, marginVertical: -9, alignItems: 'center', justifyContent: 'center' },
  chipHit: { paddingVertical: 8, marginVertical: -8 },
  langText: { fontFamily: fonts.body, fontSize: 12, lineHeight: 17 },
  plate: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 6,
    paddingRight: 10,
    paddingVertical: 4,
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: c.paper,
    borderWidth: 2,
    borderColor: c.ink,
  },
  slot: {
    width: 18,
    height: 30,
    borderWidth: 2,
    borderColor: c.ink,
    borderRadius: 6,
    backgroundColor: c.paperBright,
    padding: 1,
  },
  rocker: { height: 13, borderRadius: 3, borderWidth: stroke.detail, borderColor: c.ink, overflow: 'hidden' },
  plateLabel: { fontFamily: fonts.body, fontSize: 12, lineHeight: 15, color: c.ink },
  plateState: { fontFamily: fonts.display, fontSize: 13, lineHeight: 16 },
  chip: {
    height: 28,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: radius.round,
    borderWidth: 2,
    borderColor: c.ink,
    backgroundColor: c.teal,
    paddingHorizontal: 10,
  },
  chipText: { fontFamily: fonts.body, fontSize: 12, lineHeight: 17, color: c.ink },
  iconKey: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: c.paper,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  iconKeyBg: { backgroundColor: c.ink, opacity: 0.65 },
});
