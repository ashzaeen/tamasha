import type { Locale, PlayerId } from '@tamasha/core';
import { Key, minTap, radius, space, stroke, type } from '@tamasha/ui';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { CHAT_MAX, CHAT_PRESETS, type ChatView, type MafiaAction } from '../engine';
import { s } from '../strings';
import { c } from './parts';

const TITLES = { jail: s.chatJail, medium: s.chatMedium, mason: s.chatMason, mafia: s.chatMafia } as const;
/** Who speaks when the view hides the name: the Jailor and the Medium stay anonymous (spec "Player screens": Chat). */
const HIDDEN = { jail: s.theJailor, medium: s.theMedium, mason: s.someone, mafia: s.someone } as const;

/**
 * Night chats on a player's own phone (spec "Player screens": Chat): Jailor and prisoner, Medium and
 * the dead, the Mason pair and the Mafia when the host turns those on. Typed messages and one-tap preset
 * lines; chats close when night ends. The phone sends by the chat's kind, never a key that names anyone.
 */
export function ChatPanel({
  locale,
  me,
  chat,
  name,
  send,
}: {
  locale: Locale;
  me: PlayerId;
  chat: ChatView;
  name: (id: PlayerId) => string;
  send: (a: MafiaAction) => Promise<void>;
}) {
  const [text, setText] = useState('');
  const [failed, setFailed] = useState(false);
  const post = (body: { text: string } | { preset: string }) =>
    send({ type: 'chat', from: me, channel: chat.channel, ...body }).then(
      () => {
        setFailed(false);
        if ('text' in body) setText('');
      },
      () => setFailed(true),
    );
  return (
    <View style={styles.panel}>
      <Text accessibilityRole="header" style={[type.key, styles.warn]}>{TITLES[chat.channel][locale]}</Text>
      <View accessibilityLiveRegion="polite" style={styles.log}>
        {chat.messages.length === 0 && <Text style={[type.label, styles.muted]}>{s.chatEmpty[locale]}</Text>}
        {chat.messages.map((m, i) => (
          <Text key={i} style={[type.body, m.mine ? styles.mine : styles.paper]}>
            {`${m.mine ? s.you[locale] : m.from ? name(m.from) : HIDDEN[chat.channel][locale]}: ${m.text ?? (m.preset ? (CHAT_PRESETS[m.preset]?.[locale] ?? '') : '')}`}
          </Text>
        ))}
      </View>
      <View style={styles.presets}>
        {Object.entries(CHAT_PRESETS).map(([key, line]) => (
          <Pressable key={key} accessibilityRole="button" accessibilityLabel={line[locale]} onPress={() => post({ preset: key })} style={styles.preset}>
            <Text style={[type.label, styles.paper]}>{line[locale]}</Text>
          </Pressable>
        ))}
      </View>
      <TextInput
        value={text}
        onChangeText={setText}
        maxLength={CHAT_MAX}
        placeholder={s.chatPlaceholder[locale]}
        placeholderTextColor={c.textMuted}
        accessibilityLabel={s.chatPlaceholder[locale]}
        style={[type.body, styles.input]}
      />
      <Key label={s.chatSend[locale]} variant="quiet" disabled={text.trim() === ''} onPress={() => post({ text })} />
      {failed && <Text style={[type.label, styles.warn]}>{s.sendFailed[locale]}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { gap: space[2], padding: space[3], borderRadius: radius.switch, borderWidth: stroke.detail, borderColor: c.paper, borderStyle: 'dashed' },
  log: { gap: space[1] },
  presets: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  preset: { minHeight: minTap, justifyContent: 'center', paddingHorizontal: space[3], borderRadius: radius.switch, borderWidth: stroke.detail, borderColor: c.paper },
  input: { minHeight: minTap, borderWidth: stroke.control, borderColor: c.ink, borderRadius: radius.switch, backgroundColor: c.paper, color: c.ink, paddingHorizontal: space[3] },
  paper: { color: c.paper },
  mine: { color: c.marigold },
  muted: { color: c.textMuted },
  warn: { color: c.marigold },
});
