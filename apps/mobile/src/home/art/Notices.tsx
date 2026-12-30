import type { Locale, LocalizedText } from '@tamasha/core';
import { ArtFrame, art, colors, SceneGroup, SceneText } from '@tamasha/ui';
import { memo } from 'react';
import { Circle, G, Path, Rect } from 'react-native-svg';
import { homeText } from '../strings';

const c = colors('blackout');

/** The poster wall between the game cards and the shelf, on a 390 x 480 board (mock top 730). */
export const NOTICES_BOX = { width: 390, height: 480 } as const;

/**
 * The painted "no posters" warning, the coaching-centre and to-let posters, the
 * gully cricket chalk scoreboard, bat and ball.
 * Drawn as one piece to match the mock exactly, gully cricket chalk included;
 * @tamasha/ui WallNotices (Poster, ToLetPoster, PaintedWarning) suits other screens.
 */
export const Notices = memo(function Notices({ locale }: { locale: Locale }) {
  const s = (t: LocalizedText) => t[locale];
  return (
    <ArtFrame
      vbWidth={NOTICES_BOX.width}
      vbHeight={NOTICES_BOX.height}
      overlay={
        <>
          <SceneText x={195} y={38} anchor="middle" size={23} color={c.paper}>{s(homeText.noPosters)}</SceneText>
          <SceneText x={338} y={70} anchor="middle" size={10} font="body" color={c.textMuted}>{s(homeText.byOrder)}</SceneText>
          <SceneGroup x={22} y={104} rotate={-3}>
            <SceneText x={67} y={27} anchor="middle" size={locale === 'en' ? 15 : 18} color={c.paperBright}>{s(homeText.admission)}</SceneText>
            <SceneText x={97} y={55} anchor="middle" size={14} color={c.ink}>{s(homeText.sscBatch)}</SceneText>
            <SceneText x={97} y={73} anchor="middle" size={13} color={c.sindoor}>{s(homeText.boltuSir)}</SceneText>
            <SceneText x={98} y={89} anchor="middle" size={8} font="body" color={c.ink}>{s(homeText.experience)}</SceneText>
            <SceneText x={67} y={117} anchor="middle" size={11.5} font="body" color={c.ink}>{s(homeText.noGuarantee)}</SceneText>
          </SceneGroup>
          <SceneGroup x={232} y={116} rotate={4}>
            <SceneText x={52} y={22} anchor="middle" size={17} color={c.ink}>{s(homeText.toLet)}</SceneText>
            <SceneText x={52} y={90} anchor="middle" size={10.5} font="body" color={c.ink}>{s(homeText.noBachelors)}</SceneText>
            <SceneGroup x={13} y={115} rotate={-90}>
              <SceneText x={0} y={0} anchor="middle" size={8} font="body" color={c.ink}>{s(homeText.rentTab)}</SceneText>
            </SceneGroup>
            <SceneGroup x={30} y={115} rotate={-90}>
              <SceneText x={0} y={0} anchor="middle" size={8} font="body" color={c.ink}>{s(homeText.rentTab)}</SceneText>
            </SceneGroup>
            <SceneGroup x={47} y={115} rotate={-90}>
              <SceneText x={0} y={0} anchor="middle" size={8} font="body" color={c.ink}>{s(homeText.rentTab)}</SceneText>
            </SceneGroup>
            <SceneGroup x={81} y={115} rotate={-90}>
              <SceneText x={0} y={0} anchor="middle" size={8} font="body" color={c.ink}>{s(homeText.rentTab)}</SceneText>
            </SceneGroup>
            <SceneGroup x={98} y={115} rotate={-90}>
              <SceneText x={0} y={0} anchor="middle" size={8} font="body" color={c.ink}>{s(homeText.rentTab)}</SceneText>
            </SceneGroup>
          </SceneGroup>
          <SceneGroup x={262} y={312}>
            <SceneGroup x={78} y={48} rotate={16}>
              <SceneGroup x={4} y={44} rotate={-90}>
                <SceneText x={0} y={0} anchor="middle" size={11} color={c.sindoor}>{s(homeText.bappi)}</SceneText>
              </SceneGroup>
            </SceneGroup>
            <SceneGroup x={72} y={160} rotate={-6}>
              <SceneGroup x={-72} y={-160}>
                <SceneText x={72} y={160} anchor="middle" size={15} color={c.paper}>{s(homeText.noBall)}</SceneText>
              </SceneGroup>
            </SceneGroup>
          </SceneGroup>
          <SceneGroup x={34} y={334} rotate={-3}>
            <SceneText x={0} y={0} size={19} color={c.paper}>{s(homeText.gullyCricket)}</SceneText>
            <SceneText x={0} y={38} size={15} color={c.paper}>{s(homeText.bappi)}</SceneText>
            <SceneText x={0} y={66} size={15} color={c.paper}>{s(homeText.rony)}</SceneText>
            <SceneText x={84} y={66} size={13} color={c.marigold}>{s(homeText.out)}</SceneText>
            <SceneText x={0} y={100} size={12.5} font="body" color={c.textMuted}>{s(homeText.windowRule)}</SceneText>
          </SceneGroup>
        </>
      }
    >
      <Path d="M30 8Q90 -2 160 6T300 2L366 10L358 30L370 52L300 58Q220 50 150 60L40 54L20 38L34 24Z" fill={art.wallShade} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      <Path d="M44 12l10 10-4 8 9 9M338 50l-9-10 5-8" fill="none" stroke={c.ink} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
      <Path d="M92 44v14" fill="none" stroke={c.paper} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
      <Path d="M151 44v9" fill="none" stroke={c.paper} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
      <Path d="M268 44v18" fill="none" stroke={c.paper} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
      <G transform="translate(14 102) rotate(-6)">
        <Path d="M4 6h126v150l-20-8-18 14-22-10-20 12-24-8z" fill={art.lilac} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M70 -4h66l-6 44-30-8z" fill={c.pink} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      </G>
      <G transform="translate(22 104) rotate(-3)">
        <Path d="M0 0H134V142L120 134L108 150L90 136L72 152L52 138L32 150L18 136L0 146Z" fill={c.paper} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        <Rect x={7} y={7} width={120} height={28} rx={6} fill={c.sindoor} stroke={c.ink} strokeWidth={2.5} />
        <Circle cx={36} cy={66} r={27} fill={c.marigold} stroke={c.ink} strokeWidth={2.5} />
        <Circle cx={67.59} cy={66.0} r={1.4} fill={c.sindoor} stroke={c.ink} strokeWidth={0} />
        <Circle cx={63.35140296425695} cy={81.80597532222659} r={1.4} fill={c.sindoor} stroke={c.ink} strokeWidth={0} />
        <Circle cx={8.610625869527102} cy={81.74008528378998} r={1.4} fill={c.sindoor} stroke={c.ink} strokeWidth={0} />
        <Circle cx={4.410091536983682} cy={65.92395200035533} r={1.4} fill={c.sindoor} stroke={c.ink} strokeWidth={0} />
        <Circle cx={8.686726711925868} cy={50.12822623992592} r={1.4} fill={c.sindoor} stroke={c.ink} strokeWidth={0} />
        <Circle cx={20.292893966340714} cy={38.591699796459764} r={1.4} fill={c.sindoor} stroke={c.ink} strokeWidth={0} />
        <Circle cx={36.114071861741316} cy={34.41020595808895} r={1.4} fill={c.sindoor} stroke={c.ink} strokeWidth={0} />
        <Circle cx={51.904638509592786} cy={38.7058509222365} r={1.4} fill={c.sindoor} stroke={c.ink} strokeWidth={0} />
        <Circle cx={63.42718656666714} cy={50.32589597338229} r={1.4} fill={c.sindoor} stroke={c.ink} strokeWidth={0} />
        <Path d="M10 94q1-17 17-20l2-6q-6-4-7-12q-4 0-3-6q2-2 3-1q-3-14 9-16q4-6 13-3q9 1 8 11q3 3 1 9q3-1 3 2q0 5-4 5q-1 8-7 11l1 6q17 3 19 20z" fill={c.ink} stroke={c.ink} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M29 74l7 9 8-9" fill="none" stroke={c.paper} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M36 81l-3 4 3 10 3-10z" fill={c.sindoor} stroke={c.ink} strokeWidth={1} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M27 54h8v6h-8zM39 54h8v6h-8zM35 56h4M22 52l5 3" fill="none" stroke={c.paper} strokeWidth={1.3} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M29 45q7-6 15-2" fill="none" stroke={c.paper} strokeWidth={1.3} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M10 100H124" fill="none" stroke={c.ink} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" strokeDasharray="3 3" />
      </G>
      <G transform="translate(30 106) rotate(-35)">
        <Path d="M-16 -6L16 -6L13 -2L16 2L13 6L-16 6L-13 2L-16 -2Z" fill={art.paperShade} opacity={0.85} />
      </G>
      <G transform="translate(150 102) rotate(30)">
        <Path d="M-16 -6L16 -6L13 -2L16 2L13 6L-16 6L-13 2L-16 -2Z" fill={art.paperShade} opacity={0.85} />
      </G>
      <G transform="translate(232 116) rotate(4)">
        <Path d="M0 0H108L101 22L110 46L104 92H0Z" fill={c.marigold} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M3 3H52Q30 30 3 40Z" fill={art.marigoldLight} stroke="none" strokeWidth={0} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M105 40L102 89H40Q80 76 105 40Z" fill={c.marigoldDeep} stroke="none" strokeWidth={0} strokeLinejoin="round" strokeLinecap="round" />
        <Circle cx={82} cy={50} r={0.88} fill={art.amberDark} opacity={0.55} />
        <Circle cx={88} cy={50} r={0.91} fill={art.amberDark} opacity={0.55} />
        <Circle cx={94} cy={50} r={0.94} fill={art.amberDark} opacity={0.55} />
        <Circle cx={79} cy={56} r={0.88} fill={art.amberDark} opacity={0.55} />
        <Circle cx={85} cy={56} r={0.91} fill={art.amberDark} opacity={0.55} />
        <Circle cx={91} cy={56} r={0.94} fill={art.amberDark} opacity={0.55} />
        <Circle cx={97} cy={56} r={0.97} fill={art.amberDark} opacity={0.55} />
        <Circle cx={70} cy={62} r={0.88} fill={art.amberDark} opacity={0.55} />
        <Circle cx={76} cy={62} r={0.91} fill={art.amberDark} opacity={0.55} />
        <Circle cx={82} cy={62} r={0.94} fill={art.amberDark} opacity={0.55} />
        <Circle cx={88} cy={62} r={0.97} fill={art.amberDark} opacity={0.55} />
        <Circle cx={94} cy={62} r={1.01} fill={art.amberDark} opacity={0.55} />
        <Circle cx={67} cy={68} r={0.88} fill={art.amberDark} opacity={0.55} />
        <Circle cx={73} cy={68} r={0.91} fill={art.amberDark} opacity={0.55} />
        <Circle cx={79} cy={68} r={0.94} fill={art.amberDark} opacity={0.55} />
        <Circle cx={85} cy={68} r={0.97} fill={art.amberDark} opacity={0.55} />
        <Circle cx={91} cy={68} r={1.01} fill={art.amberDark} opacity={0.55} />
        <Circle cx={97} cy={68} r={1.04} fill={art.amberDark} opacity={0.55} />
        <Circle cx={58} cy={74} r={0.88} fill={art.amberDark} opacity={0.55} />
        <Circle cx={64} cy={74} r={0.91} fill={art.amberDark} opacity={0.55} />
        <Circle cx={70} cy={74} r={0.94} fill={art.amberDark} opacity={0.55} />
        <Circle cx={76} cy={74} r={0.97} fill={art.amberDark} opacity={0.55} />
        <Circle cx={82} cy={74} r={1.01} fill={art.amberDark} opacity={0.55} />
        <Circle cx={88} cy={74} r={1.04} fill={art.amberDark} opacity={0.55} />
        <Circle cx={94} cy={74} r={1.07} fill={art.amberDark} opacity={0.55} />
        <Circle cx={61} cy={80} r={0.91} fill={art.amberDark} opacity={0.55} />
        <Circle cx={67} cy={80} r={0.94} fill={art.amberDark} opacity={0.55} />
        <Circle cx={73} cy={80} r={0.97} fill={art.amberDark} opacity={0.55} />
        <Circle cx={79} cy={80} r={1.01} fill={art.amberDark} opacity={0.55} />
        <Circle cx={85} cy={80} r={1.04} fill={art.amberDark} opacity={0.55} />
        <Circle cx={91} cy={80} r={1.07} fill={art.amberDark} opacity={0.55} />
        <Circle cx={97} cy={80} r={1.10} fill={art.amberDark} opacity={0.55} />
        <Circle cx={58} cy={86} r={0.94} fill={art.amberDark} opacity={0.55} />
        <Circle cx={64} cy={86} r={0.97} fill={art.amberDark} opacity={0.55} />
        <Circle cx={70} cy={86} r={1.01} fill={art.amberDark} opacity={0.55} />
        <Circle cx={76} cy={86} r={1.04} fill={art.amberDark} opacity={0.55} />
        <Circle cx={82} cy={86} r={1.07} fill={art.amberDark} opacity={0.55} />
        <Circle cx={88} cy={86} r={1.10} fill={art.amberDark} opacity={0.55} />
        <Circle cx={94} cy={86} r={1.13} fill={art.amberDark} opacity={0.55} />
        <Path d="M2 46L104 43M55 2L52 90" fill="none" stroke={art.amberDark} strokeWidth={1} strokeLinejoin="round" strokeLinecap="round" opacity={0.6} />
        <Path d="M2 48L104 45" fill="none" stroke={art.glowWarm} strokeWidth={1} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M8 12h7" fill="none" stroke={art.amberDeep} strokeWidth={1} strokeLinejoin="round" strokeLinecap="round" opacity={0.5} />
        <Path d="M86 10h9" fill="none" stroke={art.amberDeep} strokeWidth={1} strokeLinejoin="round" strokeLinecap="round" opacity={0.5} />
        <Path d="M6 70h5" fill="none" stroke={art.amberDeep} strokeWidth={1} strokeLinejoin="round" strokeLinecap="round" opacity={0.5} />
        <Path d="M90 66h8" fill="none" stroke={art.amberDeep} strokeWidth={1} strokeLinejoin="round" strokeLinecap="round" opacity={0.5} />
        <Path d="M12 86h11" fill="none" stroke={art.amberDeep} strokeWidth={1} strokeLinejoin="round" strokeLinecap="round" opacity={0.5} />
        <Path d="M70 5h5" fill="none" stroke={art.amberDeep} strokeWidth={1} strokeLinejoin="round" strokeLinecap="round" opacity={0.5} />
        <Circle cx={90} cy={28} r={9} fill="none" stroke={c.wood} strokeWidth={2.500} opacity={0.35} />
        <Path d="M6 6h7M95 6h7" fill="none" stroke={c.tinLight} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M18 50L50 28L84 50z" fill={c.sindoor} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        <Rect x={24} y={49} width={54} height={30} rx={0} fill={c.paper} stroke={c.ink} strokeWidth={2.5} />
        <Rect x={30} y={55} width={13} height={11} rx={2} fill={c.teal} stroke={c.ink} strokeWidth={1.8} />
        <Rect x={59} y={55} width={13} height={11} rx={2} fill={c.teal} stroke={c.ink} strokeWidth={1.8} />
        <Circle cx={37} cy={62} r={2.5} fill={c.ink} stroke={c.ink} strokeWidth={0} />
        <Circle cx={65} cy={62} r={2.5} fill={c.ink} stroke={c.ink} strokeWidth={0} />
        <Path d="M28 52l15 4M74 52l-15 4" fill="none" stroke={c.ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        <Rect x={46} y={66} width={11} height={13} rx={3} fill={art.woodDark} stroke={c.ink} strokeWidth={1.8} />
        <Rect x={2} y={93} width={16} height={40} rx={0} fill={c.marigold} stroke={c.ink} strokeWidth={1.5} strokeDasharray="4 2" />
        <Rect x={19} y={93} width={16} height={43} rx={0} fill={c.marigold} stroke={c.ink} strokeWidth={1.5} strokeDasharray="4 2" />
        <Rect x={36} y={93} width={16} height={40} rx={0} fill={c.marigold} stroke={c.ink} strokeWidth={1.5} strokeDasharray="4 2" />
        <Rect x={70} y={93} width={16} height={40} rx={0} fill={c.marigold} stroke={c.ink} strokeWidth={1.5} strokeDasharray="4 2" />
        <Rect x={87} y={93} width={16} height={43} rx={0} fill={c.marigold} stroke={c.ink} strokeWidth={1.5} strokeDasharray="4 2" />
      </G>
      <G transform="translate(286 116) rotate(4)">
        <Path d="M-16 -6L16 -6L13 -2L16 2L13 6L-16 6L-13 2L-16 -2Z" fill={art.paperShade} opacity={0.85} />
      </G>
      <G transform="translate(262 312) rotate(0)">
        <Path d="M18 14l-3 104" fill="none" stroke={c.paper} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M40 12l1 104" fill="none" stroke={c.paper} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M62 14l4 104" fill="none" stroke={c.paper} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M12 10l24-4M44 6l24 4" fill="none" stroke={c.paper} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M0 120q42 8 86 0" fill="none" stroke={c.paper} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
        <Rect x={2} y={112} width={30} height={12} rx={2} fill={art.brickRed} stroke={c.ink} strokeWidth={2.5} />
        <Rect x={6} y={100} width={26} height={12} rx={2} fill={c.terracotta} stroke={c.ink} strokeWidth={2.5} />
        <Path d="M10 106h6M20 118h8" fill="none" stroke={c.ink} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
        <G transform="translate(78 48) rotate(16)">
          <Path d="M-7 -26h14v26q9 4 9 14v62q0 8-8 8H-8q-8 0-8-8V14q0-10 9-14z" fill={art.skinLight} stroke={c.ink} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
          <Rect x={-6} y={-44} width={12} height={20} rx={4} fill={c.teal} stroke={c.ink} strokeWidth={2.5} />
          <Path d="M-6 -38l12 6M-6 -31l12 6" fill="none" stroke={c.ink} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
          <Path d="M-9 16v52M0 20v30" fill="none" stroke={art.woodMid} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
        </G>
        <Circle cx={20} cy={148} r={13} fill={c.sindoor} stroke={c.ink} strokeWidth={2.5} />
        <Path d="M9 142q11 5 22 0M9 154q11-5 22 0" fill="none" stroke={c.paper} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M38 146h14M36 156h10" fill="none" stroke={c.paper} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M-12 134v18" fill="none" stroke={c.paper} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M-7 134v18" fill="none" stroke={c.paper} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M-2 134v18" fill="none" stroke={c.paper} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M3 134v18" fill="none" stroke={c.paper} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M-16 150l26-14" fill="none" stroke={c.paper} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      </G>
      <G transform="translate(34 334) rotate(-3)">
        <Path d="M0 9q55 7 112-2" fill="none" stroke={c.paper} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M62 25v15" fill="none" stroke={c.paper} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M69 25v15" fill="none" stroke={c.paper} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M76 25v15" fill="none" stroke={c.paper} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M83 25v15" fill="none" stroke={c.paper} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M58 37l30-9" fill="none" stroke={c.paper} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M62 53v15" fill="none" stroke={c.paper} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M69 53v15" fill="none" stroke={c.paper} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        <Path d="M4 114q10 12 26 8l-6-7m6 7l-9 5" fill="none" stroke={c.textMuted} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      </G>
    </ArtFrame>
  );
});
