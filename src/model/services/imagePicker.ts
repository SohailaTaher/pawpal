/**
 * MODEL (device service): takes a photo with the camera or picks one from the gallery.
 * Wraps expo-image-picker so ViewModels never touch the device API directly.
 */
import * as ImagePicker from 'expo-image-picker';
import type { PickedPhoto } from '../entities/photos';

export type PhotoSource = 'camera' | 'library';

/** Thrown with a message the user can act on (permission denied, no camera…). */
export class PhotoPickError extends Error {
  constructor(
    message: string,
    /** True when the user must enable the permission in the phone's Settings. */
    readonly needsSettings = false,
  ) {
    super(message);
  }
}

async function ensurePermission(source: PhotoSource) {
  const res = source === 'camera' ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (res.granted) return;
  const what = source === 'camera' ? 'Camera' : 'Photo library';
  if (!res.canAskAgain) throw new PhotoPickError(`${what} access is turned off for PawPal. You can turn it on in your phone's Settings.`, true);
  throw new PhotoPickError(`PawPal needs ${what.toLowerCase()} access to add a photo of your pet.`);
}

export const imagePicker = {
  /** Resolves undefined when the user cancels. */
  async pick(source: PhotoSource): Promise<PickedPhoto | undefined> {
    await ensurePermission(source);
    const options: ImagePicker.ImagePickerOptions = {
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7, // compress so uploads stay small
    };
    let result: ImagePicker.ImagePickerResult;
    try {
      result = source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
    } catch {
      throw new PhotoPickError(source === 'camera' ? 'The camera is not available on this device.' : 'Could not open your photo library.');
    }
    if (result.canceled || !result.assets?.length) return undefined;
    const a = result.assets[0];
    return { uri: a.uri, mimeType: a.mimeType ?? 'image/jpeg', fileSize: a.fileSize, width: a.width, height: a.height };
  },
};
