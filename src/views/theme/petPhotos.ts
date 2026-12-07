import type { ImageSourcePropType } from 'react-native';

export const petPhotos: Record<string, ImageSourcePropType> = {
  'pet-milo': require('../../../assets/pets/temo.jpg'),
  'pet-bella': require('../../../assets/pets/basbosa.jpg'),
  'pet-coco': require('../../../assets/pets/lilo.jpg'),
  'pet-kiwi': require('../../../assets/pets/semsem.jpg'),
};

export const reportPhotos: Record<string, ImageSourcePropType> = {
  lf1: require('../../../assets/lost/lost-cat.jpg'),
  lf2: require('../../../assets/lost/found-dog.jpg'),
  lf3: require('../../../assets/lost/lost-dog.jpg'),
};

/** The pet's uploaded photo (Supabase Storage), or a bundled sample photo, or undefined for the illustration. */
export function photoOf(pet: { id: string; photoUrl?: string }): ImageSourcePropType | undefined {
  return pet.photoUrl ? { uri: pet.photoUrl } : petPhotos[pet.id];
}

/** A lost & found report's uploaded photo, or a bundled sample photo. */
export function reportPhotoOf(r: { id: string; photoUrl?: string }): ImageSourcePropType | undefined {
  return r.photoUrl ? { uri: r.photoUrl } : reportPhotos[r.id];
}
