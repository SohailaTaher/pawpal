/**
 * MODEL (device service): reads the phone's current location with expo-location
 * and turns it into a readable area name. ViewModels never call expo-location directly.
 */
import * as Location from 'expo-location';
import { formatArea, type Coords } from '../entities/location';

/** Thrown with a message the user can act on. */
export class LocationError extends Error {
  constructor(
    message: string,
    /** True when the user must enable the permission in the phone's Settings. */
    readonly needsSettings = false,
  ) {
    super(message);
  }
}

const TIMEOUT_MS = 15000;

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([p, new Promise<T>((_, reject) => setTimeout(() => reject(new LocationError('Finding your location took too long. Try again outdoors or type the place instead.')), ms))]);
}

export const locationService = {
  /** Current position plus a short area name (area is '' if the address lookup fails). */
  async currentPlace(): Promise<{ coords: Coords; area: string }> {
    const perm = await Location.requestForegroundPermissionsAsync();
    if (!perm.granted) {
      if (!perm.canAskAgain) throw new LocationError('Location access is turned off for PawPal. You can turn it on in your phone’s Settings.', true);
      throw new LocationError('PawPal needs your location to fill in where the pet was seen. You can also type the place.');
    }
    if (!(await Location.hasServicesEnabledAsync())) throw new LocationError('Location services are off. Turn on location on your phone and try again.');

    let pos: Location.LocationObject;
    try {
      pos = await withTimeout(Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }), TIMEOUT_MS);
    } catch (e) {
      if (e instanceof LocationError) throw e;
      throw new LocationError('Could not find your location. Try again or type the place instead.');
    }
    const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };

    let area = '';
    try {
      const [address] = await Location.reverseGeocodeAsync({ latitude: coords.lat, longitude: coords.lng });
      area = formatArea(address);
    } catch {
      // The address lookup is a bonus: the coordinates are still useful without it.
    }
    return { coords, area };
  },
};
