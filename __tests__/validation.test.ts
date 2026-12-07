/**
 * Unit test 3 (shared): input validation and error messages.
 * validatePet() checks the Add / Edit pet form; friendlyError() turns Supabase and network
 * errors into messages the user can act on (exception handling).
 */
import { friendlyError } from '@/model/entities/errors';
import { validatePhoto } from '@/model/entities/photos';
import { validatePet, type PetFormValues } from '@/viewmodels/petsViewModels';

const TODAY = '2026-12-07';

const form = (over: Partial<PetFormValues> = {}): PetFormValues => ({
  name: 'Susu',
  species: 'rabbit',
  breed: 'Lionhead',
  sex: 'female',
  birthDate: '2026-08-01',
  weight: '3',
  colour: 'White',
  furHex: '#E9E4E7',
  microchip: '',
  neutered: false,
  allergies: '',
  healthNotes: '',
  careInstructions: '',
  ...over,
});

const errorsOf = (v: PetFormValues, unit: 'kg' | 'lb' = 'kg') => Object.fromEntries(Object.entries(validatePet(v, unit, TODAY)).filter(([, msg]) => msg));

describe('validatePet', () => {
  it('accepts a valid pet', () => {
    expect(errorsOf(form())).toEqual({});
  });

  it('requires a name and rejects digits or symbols in it', () => {
    expect(errorsOf(form({ name: '  ' })).name).toBe('Name is required.');
    expect(errorsOf(form({ name: 'Susu2!' })).name).toBe('Use letters, spaces, apostrophes or hyphens only.');
  });

  it('rejects a birth date in the future', () => {
    expect(errorsOf(form({ birthDate: '2026-12-08' })).birthDate).toBe('Date of birth cannot be in the future.');
  });

  it('rejects zero, negative or unrealistic weights, and accepts a comma as the decimal sign', () => {
    expect(errorsOf(form({ weight: '0' })).weight).toBe('Enter a weight greater than 0.');
    expect(errorsOf(form({ weight: '-2' })).weight).toBe('Enter a weight greater than 0.');
    expect(errorsOf(form({ weight: '300' }), 'lb').weight).toBe('That is over 265 lb — please check the value.');
    expect(errorsOf(form({ weight: '3,5' })).weight).toBeUndefined();
  });

  it('only accepts microchip numbers with 9 to 15 digits', () => {
    expect(errorsOf(form({ microchip: '12345' })).microchip).toBe('Microchip numbers have 9–15 digits.');
    expect(errorsOf(form({ microchip: '985 112 003 456 789' })).microchip).toBeUndefined();
  });
});

describe('validatePhoto', () => {
  it('rejects photos over 5 MB and unsupported file types', () => {
    expect(validatePhoto({ uri: 'file://a.jpg', mimeType: 'image/jpeg', fileSize: 6 * 1024 * 1024 })).toMatch(/too large/);
    expect(validatePhoto({ uri: 'file://a.gif', mimeType: 'image/gif' })).toMatch(/JPG, PNG or WebP/);
    expect(validatePhoto({ uri: 'file://a.jpg', mimeType: 'image/jpeg', fileSize: 200_000, width: 800, height: 800 })).toBeUndefined();
  });
});

describe('friendlyError', () => {
  it('explains a wrong password', () => {
    expect(friendlyError({ code: 'invalid_credentials', status: 400 })).toBe('Wrong email or password.');
  });

  it('explains a lost internet connection', () => {
    expect(friendlyError(new TypeError('Network request failed'))).toBe('No internet connection. Check your connection and try again.');
  });

  it('explains a database rule violation (e.g. a check constraint)', () => {
    expect(friendlyError({ code: '23514', message: 'violates check constraint' })).toMatch(/not allowed/);
  });

  it('falls back to a general message for unknown errors', () => {
    expect(friendlyError({ message: 'weird' }, 'Could not save.')).toBe('Could not save.');
    expect(friendlyError(undefined)).toBe('Something went wrong. Please try again.');
  });
});
