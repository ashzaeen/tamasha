/**
 * Open a small text file the player picks (DECISIONS #37): shared setup and
 * card files. Pasting the text stays as the fallback, so every failure here
 * resolves to a reason instead of throwing.
 */
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { Platform } from 'react-native';

/** Setup and card files are a few KB; anything far bigger is not one of ours. */
export const MAX_TEXT_FILE_BYTES = 256 * 1024;

export type PickTextResult = { readonly ok: true; readonly name: string; readonly text: string } | { readonly ok: false; readonly reason: 'cancelled' | 'too-big' | 'unreadable' };

export async function pickTextFile(): Promise<PickTextResult> {
  try {
    const picked = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain', '*/*'], copyToCacheDirectory: true, multiple: false });
    if (picked.canceled || !picked.assets[0]) return { ok: false, reason: 'cancelled' };
    const asset = picked.assets[0];
    if (asset.size !== undefined && asset.size > MAX_TEXT_FILE_BYTES) return { ok: false, reason: 'too-big' };
    const text = Platform.OS === 'web' && asset.file ? await (asset.file as unknown as { text(): Promise<string> }).text() : await new File(asset.uri).text();
    if (text.length > MAX_TEXT_FILE_BYTES) return { ok: false, reason: 'too-big' };
    return { ok: true, name: asset.name, text };
  } catch {
    return { ok: false, reason: 'unreadable' };
  }
}
