/**
 * Unit test 1 (Member 1): vaccination status rules.
 * vaccineStatus() decides which badge a vaccine shows (overdue / due soon / up to date / complete)
 * and drives the counts on Pet Profile and the Vaccination Schedule screen.
 */
import { DUE_SOON_DAYS, latestVaccinations, vaccineStatus } from '@/model/entities/rules';
import type { Vaccination } from '@/model/entities/types';

const TODAY = new Date(2026, 11, 7, 9, 0); // 7 Dec 2026, 09:00 (fixed so results never depend on the real date)

const vaccine = (over: Partial<Vaccination> = {}): Vaccination => ({
  id: 'v1',
  petId: 'p1',
  name: 'Rabies',
  dateGiven: '2025-12-01',
  nextDue: '2026-12-01',
  clinic: 'Paws Clinic',
  notes: '',
  ...over,
});

describe('vaccineStatus', () => {
  it('is "complete" when no next dose is needed', () => {
    expect(vaccineStatus(vaccine({ nextDue: undefined }), TODAY)).toBe('complete');
  });

  it('is "overdue" when the next dose date has passed', () => {
    expect(vaccineStatus(vaccine({ nextDue: '2026-12-06' }), TODAY)).toBe('overdue');
  });

  it('is "due-soon" (not overdue) when the dose is due today', () => {
    expect(vaccineStatus(vaccine({ nextDue: '2026-12-07' }), TODAY)).toBe('due-soon');
  });

  it(`is "due-soon" up to and including ${DUE_SOON_DAYS} days ahead`, () => {
    expect(vaccineStatus(vaccine({ nextDue: '2027-01-06' }), TODAY)).toBe('due-soon'); // exactly 30 days
  });

  it(`is "up-to-date" from ${DUE_SOON_DAYS + 1} days ahead`, () => {
    expect(vaccineStatus(vaccine({ nextDue: '2027-01-07' }), TODAY)).toBe('up-to-date'); // 31 days
  });
});

describe('latestVaccinations', () => {
  it('keeps only the most recent dose of each vaccine, ignoring case and spaces in the name', () => {
    const list = [
      vaccine({ id: 'old', name: 'Rabies', dateGiven: '2024-12-01' }),
      vaccine({ id: 'new', name: ' rabies ', dateGiven: '2025-12-01' }),
      vaccine({ id: 'dhpp', name: 'DHPP', dateGiven: '2025-06-01' }),
    ];
    const ids = latestVaccinations(list).map((v) => v.id).sort();
    expect(ids).toEqual(['dhpp', 'new']);
  });
});
