import type { Locale } from '@tamasha/core';
import { colors, deletePhoto, Key, minTap, pickPhoto, space, type, type PhotoSource } from '@tamasha/ui';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { copy } from '../copy';
import { selfieKey, type Selfies } from '../flow/selfies';
import { cleanName } from '../flow/setup';
import { Selfie } from '../ui/avatars';

const c = colors('blackout');

export interface SelfiesSheetProps {
  locale: Locale;
  names: readonly string[];
  selfies: Selfies;
  /** A new selfie for a name, or null to remove it. The old file is already deleted. */
  onSelfie: (name: string, uri: string | null) => void;
}

/**
 * Spec, step 1 of one phone: "Avatars and selfies are optional" (DECISIONS
 * #35). One row per typed name: take a selfie, pick one from the photos, or
 * remove it. The file stays in the app's own folder on this phone.
 */
export function SelfiesSheet({ locale, names, selfies, onSelfie }: SelfiesSheetProps) {
  const L = (t: { bn: string; en: string }) => t[locale];
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const typed = names.map(cleanName).filter(Boolean);
  const take = (name: string, source: PhotoSource) => {
    setBusy(true);
    setProblem(null);
    void pickPhoto(source, `murubbi-selfie-${selfieKey(name)}`).then((r) => {
      setBusy(false);
      if (r.ok) {
        const old = selfies[selfieKey(name)];
        if (old) deletePhoto(old);
        onSelfie(name, r.uri);
      } else if (r.reason !== 'cancelled') setProblem(L(r.reason === 'denied' ? copy.selfieDenied : copy.selfieFailed));
    });
  };
  return (
    <View style={styles.wrap}>
      <Text style={styles.note}>{L(copy.selfiesNote)}</Text>
      {typed.length === 0 ? <Text style={styles.note}>{L(copy.selfiesNeedNames)}</Text> : null}
      {typed.map((name) => {
        const uri = selfies[selfieKey(name)];
        return (
          <View key={selfieKey(name)} style={styles.row} accessibilityLabel={L(copy.selfieOf(name))}>
            <View style={styles.who}>
              {uri ? <Selfie uri={uri} size={minTap} /> : <View style={styles.empty} />}
              <Text style={styles.name} numberOfLines={1}>
                {name}
              </Text>
            </View>
            <View style={styles.keys}>
              <Key label={L(copy.takeSelfie)} variant="primary" disabled={busy} onPress={() => take(name, 'camera')} />
              <Key label={L(copy.choosePhoto)} variant="quiet" disabled={busy} onPress={() => take(name, 'library')} />
              {uri ? (
                <Key
                  label={L(copy.removeSelfie)}
                  variant="quiet"
                  onPress={() => {
                    deletePhoto(uri);
                    onSelfie(name, null);
                  }}
                />
              ) : null}
            </View>
          </View>
        );
      })}
      {problem ? (
        <Text style={styles.problem} accessibilityLiveRegion="polite">
          {problem}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space[4] },
  note: { ...type.body, color: c.ink },
  row: { gap: space[2] },
  who: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  empty: { width: minTap, height: minTap },
  name: { ...type.title, color: c.ink, flex: 1 },
  keys: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  problem: { ...type.body, color: c.sindoor },
});
