/**
 * Pure location helpers (no Expo imports), so they can be unit-tested.
 */

export interface Coords {
  lat: number;
  lng: number;
}

/** Parts returned by reverse geocoding; any of them can be missing. */
export interface AddressParts {
  name?: string | null;
  street?: string | null;
  district?: string | null;
  subregion?: string | null;
  city?: string | null;
  region?: string | null;
}

export const isValidCoords = (c: Partial<Coords> | undefined): c is Coords =>
  !!c && typeof c.lat === 'number' && typeof c.lng === 'number' && Math.abs(c.lat) <= 90 && Math.abs(c.lng) <= 180;

/** Great-circle distance in kilometres (haversine formula). */
export function distanceKm(a: Coords, b: Coords): number {
  const R = 6371;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** "350 m away", "2.4 km away", "18 km away". */
export function formatDistance(km: number): string {
  if (km < 1) return `${Math.max(50, Math.round((km * 1000) / 50) * 50)} m away`;
  if (km < 10) return `${km.toFixed(1)} km away`;
  return `${Math.round(km)} km away`;
}

/**
 * Rounds coordinates to 3 decimals (about 100 m), so a public report shows the area
 * without revealing the reporter's exact home address.
 */
export function approximate(c: Coords, decimals = 3): Coords {
  const f = 10 ** decimals;
  return { lat: Math.round(c.lat * f) / f, lng: Math.round(c.lng * f) / f };
}

/** Short readable place for the "Place" field, e.g. "El Obour, Cairo". */
export function formatArea(p: AddressParts | undefined): string {
  if (!p) return '';
  const local = p.district || p.street || p.name || p.subregion;
  const city = p.city || p.region;
  return [local, city]
    .filter((x): x is string => !!x && !!x.trim())
    .filter((x, i, arr) => arr.indexOf(x) === i)
    .join(', ')
    .slice(0, 80);
}

/** Link that opens the location in Google Maps (app if installed, otherwise the browser). */
export function mapsUrl(c: Coords): string {
  return `https://www.google.com/maps/search/?api=1&query=${c.lat},${c.lng}`;
}
