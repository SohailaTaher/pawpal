/**
 * Unit test 2 (Member 2): repeating reminders.
 * When a repeating reminder is ticked, nextOccurrence() creates the next one, and
 * reminderBucket() decides which tab (Today / Upcoming / Overdue / Completed) it appears in.
 */
import { nextOccurrence, reminderBucket } from '@/model/entities/rules';
import type { Reminder } from '@/model/entities/types';

const NOW = new Date(2026, 11, 7, 12, 0); // 7 Dec 2026, 12:00

const reminder = (over: Partial<Reminder> = {}): Reminder => ({
  id: 'r1',
  petId: 'p1',
  title: 'Walk',
  category: 'exercise',
  due: '2026-12-07T18:00:00',
  recurrence: 'daily',
  notes: '',
  completed: false,
  ...over,
});

describe('nextOccurrence', () => {
  it('moves a daily reminder to the same time tomorrow', () => {
    expect(nextOccurrence('2026-12-07T08:30:00', 'daily')).toBe('2026-12-08T08:30:00');
  });

  it('moves a weekly reminder forward 7 days, across the end of the year', () => {
    expect(nextOccurrence('2026-12-28T09:00:00', 'weekly')).toBe('2027-01-04T09:00:00');
  });

  it('moves a monthly reminder to the same day next month', () => {
    expect(nextOccurrence('2026-12-15T10:00:00', 'monthly')).toBe('2027-01-15T10:00:00');
  });

  it('uses the last day of a shorter month instead of skipping into the next one', () => {
    expect(nextOccurrence('2027-01-31T10:00:00', 'monthly')).toBe('2027-02-28T10:00:00');
  });

  it('returns null for a one-off reminder', () => {
    expect(nextOccurrence('2026-12-07T08:30:00', 'none')).toBeNull();
  });
});

describe('reminderBucket', () => {
  it('puts a reminder later today in "today"', () => {
    expect(reminderBucket(reminder({ due: '2026-12-07T18:00:00' }), NOW)).toBe('today');
  });

  it('puts a reminder whose time has passed in "overdue"', () => {
    expect(reminderBucket(reminder({ due: '2026-12-07T08:00:00' }), NOW)).toBe('overdue');
  });

  it('puts a reminder on a later day in "upcoming"', () => {
    expect(reminderBucket(reminder({ due: '2026-12-08T08:00:00' }), NOW)).toBe('upcoming');
  });

  it('puts a ticked reminder in "completed", even if it was overdue', () => {
    expect(reminderBucket(reminder({ due: '2026-12-01T08:00:00', completed: true }), NOW)).toBe('completed');
  });
});
