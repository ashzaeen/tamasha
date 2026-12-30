import { colors, radius, space, type } from '@tamasha/ui';
import { StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { joinBaseUrl } from './config';

const c = colors('blackout');

export interface JoinQrProps {
  /** From HostRoom.joinLink(...). */
  readonly link: string;
  readonly code: string;
  readonly size?: number;
  readonly locale: 'bn' | 'en';
}

/** The QR code with the room code under it, for players who type it instead. Dark ink on a light plate, with a quiet zone. */
export function JoinQr({ link, code, size = 200, locale }: JoinQrProps) {
  return (
    <View style={styles.wrap} accessible accessibilityLabel={`${locale === 'bn' ? 'রুম কোড' : 'Room code'} ${code.split('').join(' ')}`}>
      <View style={styles.plate}>
        <QRCode value={link} size={size} color={c.ink} backgroundColor={c.paper} quietZone={space[3]} ecl="M" />
      </View>
      <Text style={[type.title, styles.code]}>{code.split('').join(' ')}</Text>
    </View>
  );
}

/** Convenience: the join link for a room on this app's host, or undefined when no address is known. */
export function linkFor(room: { joinLink(base: string): string }): string | undefined {
  const base = joinBaseUrl();
  return base ? room.joinLink(base) : undefined;
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: space[3] },
  plate: { backgroundColor: c.paper, borderColor: c.ink, borderWidth: 3, borderRadius: radius.card, padding: space[2] },
  code: { color: c.paper, letterSpacing: 4 },
});
