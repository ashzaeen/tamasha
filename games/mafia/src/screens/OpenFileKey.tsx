import type { Locale } from '@tamasha/core';
import { Key, pickTextFile, type } from '@tamasha/ui';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { s } from '../strings';
import { c } from './parts';

/** "Open a file" for shared setup and card files (DECISIONS #37); the text lands in the paste box, which stays as the fallback. */
export function OpenFileKey({ locale, onText }: { locale: Locale; onText: (text: string) => void }) {
  const [problem, setProblem] = useState<'too-big' | 'unreadable' | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <Key
        label={s.openFile[locale]}
        variant="quiet"
        disabled={busy}
        onPress={() => {
          setBusy(true);
          pickTextFile()
            .then((r) => {
              if (r.ok) {
                setProblem(null);
                onText(r.text);
              } else if (r.reason !== 'cancelled') setProblem(r.reason);
            })
            .finally(() => setBusy(false));
        }}
      />
      {problem && (
        <Text style={[type.body, styles.warn]} accessibilityLiveRegion="polite">
          {(problem === 'too-big' ? s.fileTooBig : s.fileUnreadable)[locale]}
        </Text>
      )}
    </>
  );
}

const styles = StyleSheet.create({ warn: { color: c.marigold } });
