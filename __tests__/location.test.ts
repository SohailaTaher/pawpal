/**
 * Extra unit test (Member 2): location helpers for Lost & Found.
 * distanceKm() sorts reports by "Nearest first", approximate() protects the reporter's
 * exact address, formatArea() fills the Place field, buildLostPetQuery() picks the tips videos.
 */
import { approximate, distanceKm, formatArea, formatDistance, isValidCoords } from '@/model/entities/location';
import { buildLostPetQuery } from '@/model/entities/youtube';

const TAHRIR = { lat: 30.0444, lng: 31.2357 };
const GIZA_PYRAMIDS = { lat: 29.9792, lng: 31.1342 };

describe('distanceKm / formatDistance', () => {
  it('is 0 for the same point', () => {
    expect(distanceKm(TAHRIR, TAHRIR)).toBe(0);
  });

  it('gives about 12 km from Tahrir Square to the Giza pyramids', () => {
    expect(distanceKm(TAHRIR, GIZA_PYRAMIDS)).toBeCloseTo(12.1, 0);
  });

  it('shows metres under 1 km and one decimal under 10 km', () => {
    expect(formatDistance(0.34)).toBe('350 m away');
    expect(formatDistance(2.44)).toBe('2.4 km away');
    expect(formatDistance(18.6)).toBe('19 km away');
  });
});

describe('approximate', () => {
  it('rounds coordinates to 3 decimals (about 100 m) before they are published', () => {
    expect(approximate({ lat: 30.123456, lng: 31.987654 })).toEqual({ lat: 30.123, lng: 31.988 });
  });
});

describe('isValidCoords', () => {
  it('rejects missing or impossible coordinates', () => {
    expect(isValidCoords({ lat: 30, lng: 31 })).toBe(true);
    expect(isValidCoords({ lat: undefined, lng: 31 })).toBe(false);
    expect(isValidCoords({ lat: 95, lng: 31 })).toBe(false);
  });
});

describe('formatArea', () => {
  it('builds "district, city" and skips empty or repeated parts', () => {
    expect(formatArea({ district: 'El Obour', city: 'Cairo', street: '' })).toBe('El Obour, Cairo');
    expect(formatArea({ district: null, street: 'Tahrir St', city: 'Cairo' })).toBe('Tahrir St, Cairo');
    expect(formatArea({ name: 'Cairo', city: 'Cairo' })).toBe('Cairo');
    expect(formatArea(undefined)).toBe('');
  });
});

describe('buildLostPetQuery', () => {
  it('searches for practical search steps when a pet is lost, and microchip/vet advice when one is found', () => {
    expect(buildLostPetQuery('lost', 'cat')).toBe('lost cat search steps flyers shelters microchip');
    expect(buildLostPetQuery('found')).toBe('found a stray pet what to do microchip vet');
  });
});
