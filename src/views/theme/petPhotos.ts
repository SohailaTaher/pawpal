import type { ImageSourcePropType } from 'react-native';

export const petPhotos: Record<string, ImageSourcePropType> = {
  'pet-milo': require('../../../assets/pets/temo.jpg'),
  'pet-bella': require('../../../assets/pets/basbosa.jpg'),
  'pet-coco': require('../../../assets/pets/lilo.jpg'),
  'pet-kiwi': require('../../../assets/pets/semsem.jpg'),
};

/** Real photos for the sample Lost & Found reports, keyed by report id. */
export const reportPhotos: Record<string, ImageSourcePropType> = {
  lf1: require('../../../assets/lost/lost-cat.jpg'),
  lf2: require('../../../assets/lost/found-dog.jpg'),
  lf3: require('../../../assets/lost/lost-dog.jpg'),
};
