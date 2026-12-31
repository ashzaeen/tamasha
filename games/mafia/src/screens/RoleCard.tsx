import type { Locale } from '@tamasha/core';
import { drop, radius, space, stroke, type } from '@tamasha/ui';
import { useEffect, useState, type ComponentType } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { cardPhotos, onCardPhotos, type CardPhotos } from '../flow/cardPhotos';
import { ROLE_CATALOG, TEAM_NAMES, type CustomSeat, type RoleId, type Team } from '../engine';
import { s } from '../strings';
import { ROLE_HELP } from '../lines/roles';
import { c } from './parts';

/**
 * One role card face (spec "Roles"; "Beginners": each card explains how to play it).
 *
 * Placeholder face per PM order #chat-1 and DECISIONS #25: role name, team colour,
 * power line and the full description. Art is not drawn yet; when a style is
 * approved, each role's art drops into ROLE_ART as one component and the card
 * shows it in the art panel. Nothing else changes.
 */
export type RoleArt = ComponentType<{ size: number }>;
export const ROLE_ART: Partial<Record<RoleId, RoleArt>> = {};

export const TEAM_COLOUR: Readonly<Record<Team, string>> = {
  town: c.teal,
  mafia: c.sindoor,
  'third-party': c.marigoldDeep,
};

export interface RoleCardProps {
  role: RoleId;
  locale: Locale;
  /** Compact drops the long description, for lists. The dealt card always shows it. */
  compact?: boolean;
  /** A custom card (spec "Custom cards"): its own name, team and words; `role` is the power it plays as. */
  custom?: CustomSeat | null;
}

/** This phone's custom card photos, kept in step across screens (DECISIONS #35). */
export function useCardPhotos(): CardPhotos {
  const [photos, setPhotos] = useState(cardPhotos());
  useEffect(() => onCardPhotos(setPhotos), []);
  return photos;
}

export function RoleCard({ role, locale, compact, custom }: RoleCardProps) {
  const photos = useCardPhotos();
  const built = ROLE_CATALOG[role];
  const builtHelp = ROLE_HELP[role];
  const card = custom ? { name: custom.name, team: custom.team } : built;
  const help = custom
    ? {
        power:
          custom.freeText !== undefined
            ? { bn: `${s.cardHostOnly.bn}: ${custom.freeText}`, en: `${s.cardHostOnly.en}: ${custom.freeText}` }
            : { bn: `${s.powerLike.bn} ${built.name.bn}। ${builtHelp.power.bn}`, en: `${s.powerLike.en} ${built.name.en}. ${builtHelp.power.en}` },
        play: custom.description,
      }
    : builtHelp;
  // Custom cards show their photo when this phone has one (DECISIONS #35), else a blank art slot.
  const Art = custom ? undefined : ROLE_ART[role];
  const photo = custom ? photos[custom.id] : undefined;
  const teamColour = TEAM_COLOUR[card.team];
  const onTeam = card.team === 'mafia' ? c.paperBright : c.ink;
  return (
    <View
      style={styles.wrap}
      accessible
      accessibilityLabel={`${card.name[locale]}, ${TEAM_NAMES[card.team][locale]}. ${help.power[locale]}${compact ? '' : ` ${help.play[locale]}`}`}
    >
      <View style={styles.drop} />
      <View style={styles.card}>
        <View style={[styles.band, { backgroundColor: teamColour }]}>
          <Text style={[type.label, { color: onTeam }]}>{TEAM_NAMES[card.team][locale]}</Text>
        </View>
        {!compact && (
          <View style={[styles.art, { borderColor: teamColour }]}>{photo ? <Image source={{ uri: photo }} style={styles.photo} accessibilityIgnoresInvertColors /> : Art ? <Art size={96} /> : <View style={[styles.artBlank, { backgroundColor: teamColour }]} />}</View>
        )}
        <View style={styles.body}>
          <Text style={[type.title, styles.ink, styles.center]} numberOfLines={2} adjustsFontSizeToFit>
            {card.name[locale]}
          </Text>
          <Text style={[type.body, styles.ink, styles.center]}>{help.power[locale]}</Text>
          {!compact && (
            <>
              <View style={[styles.rule, { backgroundColor: teamColour }]} />
              <Text style={[type.body, styles.inkSoft]}>{help.play[locale]}</Text>
            </>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'relative', alignSelf: 'stretch', marginRight: drop.paste, marginBottom: drop.paste },
  drop: { position: 'absolute', left: drop.paste, right: -drop.paste, top: drop.paste, bottom: -drop.paste, backgroundColor: c.ink, borderRadius: radius.card },
  card: { backgroundColor: c.paper, borderWidth: stroke.control, borderColor: c.ink, borderRadius: radius.card, overflow: 'hidden' },
  band: { paddingVertical: space[1], alignItems: 'center', borderBottomWidth: stroke.control, borderColor: c.ink },
  art: { alignSelf: 'center', marginTop: space[3], width: 112, height: 112, borderRadius: radius.round, borderWidth: stroke.art, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  photo: { width: 112, height: 112 },
  artBlank: { width: 96, height: 96, borderRadius: radius.round, opacity: 0.35 },
  body: { padding: space[4], gap: space[2] },
  rule: { height: stroke.detail, marginVertical: space[1], borderRadius: radius.small },
  ink: { color: c.ink },
  inkSoft: { color: c.ink, opacity: 0.85 },
  center: { textAlign: 'center' },
});
