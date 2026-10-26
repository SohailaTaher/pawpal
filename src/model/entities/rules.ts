import { addDays, addMonths, daysBetween, isSameDay, parseLocal, toISODateTime } from './dates';
import type { Medication, Pet, Recurrence, Reminder, Vaccination, WeightUnit } from './types';

export type VaccineStatus = 'overdue' | 'due-soon' | 'up-to-date' | 'complete';
export const DUE_SOON_DAYS = 30;

export function vaccineStatus(v: Vaccination, now: Date = new Date()): VaccineStatus {
  if (!v.nextDue) return 'complete';
  const days = daysBetween(now, parseLocal(v.nextDue));
  if (days < 0) return 'overdue';
  if (days <= DUE_SOON_DAYS) return 'due-soon';
  return 'up-to-date';
}

export function latestVaccinations(list: Vaccination[]): Vaccination[] {
  const byName = new Map<string, Vaccination>();
  for (const v of list) {
    const key = v.name.trim().toLowerCase();
    const prev = byName.get(key);
    if (!prev || v.dateGiven > prev.dateGiven) byName.set(key, v);
  }
  return [...byName.values()];
}

export type ReminderBucket = 'overdue' | 'today' | 'upcoming' | 'completed';

export function reminderBucket(r: Reminder, now: Date = new Date()): ReminderBucket {
  if (r.completed) return 'completed';
  const due = parseLocal(r.due);
  if (due.getTime() < now.getTime()) return 'overdue';
  if (isSameDay(due, now)) return 'today';
  return 'upcoming';
}

export function nextOccurrence(due: string, recurrence: Recurrence): string | null {
  const d = parseLocal(due);
  switch (recurrence) {
    case 'daily':
      return toISODateTime(addDays(d, 1));
    case 'weekly':
      return toISODateTime(addDays(d, 7));
    case 'monthly':
      return toISODateTime(addMonths(d, 1));
    default:
      return null;
  }
}

export type MedicationStatus = 'active' | 'completed';

export function medicationStatus(m: Medication, now: Date = new Date()): MedicationStatus {
  if (m.endDate && daysBetween(now, parseLocal(m.endDate)) < 0) return 'completed';
  return 'active';
}

export function petAge(p: Pet, now: Date = new Date()): string {
  const b = parseLocal(p.birthDate);
  let months = (now.getFullYear() - b.getFullYear()) * 12 + (now.getMonth() - b.getMonth());
  if (now.getDate() < b.getDate()) months -= 1;
  if (months < 1) return 'Under 1 month';
  const y = Math.floor(months / 12);
  const m = months % 12;
  const yy = y ? `${y} yr${y > 1 ? 's' : ''}` : '';
  const mm = m ? `${m} mo` : '';
  return [yy, mm].filter(Boolean).join(' ');
}

export function formatWeight(kg: number, unit: WeightUnit): string {
  if (unit === 'kg') return kg < 1 ? `${Math.round(kg * 1000)} g` : `${kg.toFixed(1)} kg`;
  const lb = kg * 2.20462;
  return lb < 1 ? `${(lb * 16).toFixed(1)} oz` : `${lb.toFixed(1)} lb`;
}

export function toKg(value: number, unit: WeightUnit): number {
  return unit === 'kg' ? value : value / 2.20462;
}

export type WellnessLevel = 'great' | 'attention' | 'overdue';

export function wellnessLevel(overdueCount: number, dueSoonCount: number): WellnessLevel {
  if (overdueCount > 0) return 'overdue';
  if (dueSoonCount > 0) return 'attention';
  return 'great';
}
