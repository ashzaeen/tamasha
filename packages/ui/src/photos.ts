/**
 * Take or pick a photo for something on this phone (DECISIONS #35): a custom
 * card's face, a player's picture. Photos are copied into the app's own
 * documents folder and never uploaded. Native only: on the web the keys hide.
 */
import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

export const photosSupported = Platform.OS !== 'web';

export type PhotoSource = 'camera' | 'library';
export type PickPhotoResult = { readonly ok: true; readonly uri: string } | { readonly ok: false; readonly reason: 'cancelled' | 'denied' | 'failed' };

const FOLDER = 'photos';

/** Opens the camera or the photo library, square crop, and keeps a copy named `name` (a new file each time, so caches never show an old one). */
export async function pickPhoto(source: PhotoSource, name: string): Promise<PickPhotoResult> {
  if (!photosSupported) return { ok: false, reason: 'failed' };
  try {
    if (source === 'camera') {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) return { ok: false, reason: 'denied' };
    }
    const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.6 };
    const result = source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
    if (result.canceled || !result.assets[0]) return { ok: false, reason: 'cancelled' };
    const dir = new Directory(Paths.document, FOLDER);
    if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
    const safe = name.replace(/[^a-z0-9-]/gi, '_');
    const target = new File(dir, `${safe}-${Date.now().toString(36)}.jpg`);
    new File(result.assets[0].uri).copy(target);
    return { ok: true, uri: target.uri };
  } catch {
    return { ok: false, reason: 'failed' };
  }
}

/** Deletes a photo this helper kept. Anything else is left alone. */
export function deletePhoto(uri: string): void {
  if (!photosSupported) return;
  try {
    const file = new File(uri);
    if (file.uri.includes(`/${FOLDER}/`) && file.exists) file.delete();
  } catch {
    // Already gone.
  }
}
