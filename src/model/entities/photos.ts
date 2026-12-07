/**
 * Pure rules for pet photos (no Expo or Supabase imports), so they can be unit-tested.
 */

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic'];

export interface PickedPhoto {
  uri: string;
  mimeType?: string;
  fileSize?: number;
  width?: number;
  height?: number;
}

/** Returns an error message, or undefined when the photo can be uploaded. */
export function validatePhoto(photo: PickedPhoto): string | undefined {
  if (!photo.uri) return 'No photo was selected.';
  if (photo.mimeType && !ALLOWED_PHOTO_TYPES.includes(photo.mimeType.toLowerCase())) return 'Please choose a JPG, PNG or WebP image.';
  if (photo.fileSize !== undefined && photo.fileSize > MAX_PHOTO_BYTES) return 'This photo is too large. Please choose one under 5 MB.';
  if (photo.width !== undefined && photo.height !== undefined && (photo.width < 100 || photo.height < 100)) return 'This photo is too small. Please choose a larger one.';
  return undefined;
}

/** File extension for a MIME type ("image/png" -> "png"); JPEG by default. */
export function photoExtension(mimeType?: string): string {
  const sub = (mimeType ?? '').toLowerCase().split('/')[1];
  return sub === 'png' || sub === 'webp' || sub === 'heic' ? sub : 'jpg';
}

/**
 * Storage path for a pet photo. The first folder must be the user's id, because the
 * storage policy only lets users write inside their own folder. The timestamp gives each
 * upload a new URL, so phones do not keep showing an old cached image.
 */
export function photoStoragePath(userId: string, petId: string, mimeType?: string, now: Date = new Date()): string {
  return `${userId}/${petId}-${now.getTime()}.${photoExtension(mimeType)}`;
}

/** Reverse of the public URL: ".../object/public/pet-photos/<path>" -> "<path>". */
export function storagePathFromUrl(url: string | undefined, bucket: string): string | undefined {
  if (!url) return undefined;
  const marker = `/object/public/${bucket}/`;
  const i = url.indexOf(marker);
  return i === -1 ? undefined : decodeURIComponent(url.slice(i + marker.length).split('?')[0]);
}
