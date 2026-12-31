/**
 * Share a view as a picture (DECISIONS #34): Mafia's morning newspaper,
 * Murubbi's best-answer card. The picture is drawn on the phone and handed to
 * the system share sheet; nothing is uploaded. Native only: on the web the
 * share keys hide.
 */
import * as Sharing from 'expo-sharing';
import type { RefObject } from 'react';
import { Platform } from 'react-native';
import { captureRef } from 'react-native-view-shot';

export const imageShareSupported = Platform.OS !== 'web';

export type ShareImageResult = 'shared' | 'unavailable' | 'failed';

/** `view` is a ref on the View to draw (give it `collapsable={false}` so Android keeps it). */
export async function shareViewAsImage(view: RefObject<unknown>, options: { readonly dialogTitle?: string } = {}): Promise<ShareImageResult> {
  if (!imageShareSupported || !view.current) return 'unavailable';
  try {
    if (!(await Sharing.isAvailableAsync())) return 'unavailable';
    const uri = await captureRef(view as Parameters<typeof captureRef>[0], { format: 'png', quality: 1, result: 'tmpfile' });
    await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: options.dialogTitle, UTI: 'public.png' });
    return 'shared';
  } catch {
    return 'failed';
  }
}
