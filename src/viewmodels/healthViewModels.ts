import { useMemo } from 'react';
import { isValidISODate, parseLocal, toISODate, toISODateTime } from '@/model/entities/dates';
import { latestVaccinations, vaccineStatus, type VaccineStatus } from '@/model/entities/rules';
import type { Vaccination } from '@/model/entities/types';
import { careRepository } from '@/model/repositories/careRepository';
import { healthRepository } from '@/model/repositories/healthRepository';
import { petRepository } from '@/model/repositories/petRepository';
import { first, rules, useDatabase, useForm, useNow, type Errors } from './shared';

export function useVaccinationsViewModel(petId: string) {
  const db = useDatabase();
  const now = useNow();
  return useMemo(() => {
    const all = healthRepository.vaccinations(petId);
    const latest = latestVaccinations(all);
    const order: Record<VaccineStatus, number> = { overdue: 0, 'due-soon': 1, 'up-to-date': 2, complete: 3 };
    const current = latest
      .map((v) => ({ v, status: vaccineStatus(v, now) }))
      .sort((a, b) => order[a.status] - order[b.status] || (a.v.nextDue ?? '9').localeCompare(b.v.nextDue ?? '9'));
    const latestIds = new Set(latest.map((v) => v.id));
    const history = all.filter((v) => !latestIds.has(v.id));
    return {
      pet: petRepository.get(petId),
      current,
      history,
      counts: {
        overdue: current.filter((c) => c.status === 'overdue').length,
        dueSoon: current.filter((c) => c.status === 'due-soon').length,
        ok: current.filter((c) => c.status === 'up-to-date' || c.status === 'complete').length,
      },
      remove: (id: string) => healthRepository.removeVaccination(id),
    };
  }, [db, petId]); // eslint-disable-line react-hooks/exhaustive-deps
}

export function useVisitsViewModel(petId: string) {
  const db = useDatabase();
  return useMemo(
    () => ({
      pet: petRepository.get(petId),
      visits: healthRepository.visits(petId),
      remove: (id: string) => healthRepository.removeVisit(id),
    }),
    [db, petId], // eslint-disable-line react-hooks/exhaustive-deps
  );
}

export type RecordType = 'vaccination' | 'visit';

export interface RecordFormValues {
  date: string;
  time: string;
  clinic: string;
  notes: string;
  vaccineName: string;
  needsBooster: boolean;
  nextDue: string;
  addReminder: boolean;
  reason: string;
  prescribed: string;
  followUp: string;
}

export function validateRecord(type: RecordType, v: RecordFormValues, today: string): Errors<RecordFormValues> {
  const dateErr = !isValidISODate(v.date) ? 'Choose a date.' : undefined;
  const notFuture = (label: string) => (v.date > today ? `${label} cannot be in the future.` : undefined);
  switch (type) {
    case 'vaccination':
      return {
        vaccineName: first(rules.required(v.vaccineName, 'Vaccine name'), rules.maxLength(v.vaccineName, 40, 'Vaccine name')),
        date: dateErr ?? notFuture('Date given'),
        clinic: rules.required(v.clinic, 'Clinic or vet'),
        nextDue: v.needsBooster
          ? !isValidISODate(v.nextDue)
            ? 'Choose when the next dose is due.'
            : v.nextDue <= v.date
              ? 'Next dose must be after the date given.'
              : undefined
          : undefined,
      };
    case 'visit':
      return {
        date: dateErr ?? notFuture('Visit date'),
        clinic: rules.required(v.clinic, 'Clinic'),
        reason: first(rules.required(v.reason, 'Reason for visit'), rules.maxLength(v.reason, 60, 'Reason')),
        followUp: v.followUp && v.followUp <= v.date ? 'Follow-up must be after the visit.' : undefined,
      };
  }
}

export function useHealthRecordFormViewModel(petId: string, type: RecordType = 'vaccination') {
  const today = toISODate(new Date());
  const pet = petRepository.get(petId);
  const lastClinic = healthRepository.visits(petId)[0]?.clinic ?? '';

  const form = useForm<RecordFormValues>(
    {
      date: today,
      time: '10:00',
      clinic: lastClinic,
      notes: '',
      vaccineName: '',
      needsBooster: true,
      nextDue: '',
      addReminder: true,
      reason: '',
      prescribed: '',
      followUp: '',
    },
    (v) => validateRecord(type, v, today),
  );

  const save = (): { ok: boolean; vaccination?: Vaccination } => {
    let vaccination: Vaccination | undefined;
    const ok = form.submit((v) => {
      if (type === 'vaccination') {
        vaccination = healthRepository.saveVaccination({
          petId,
          name: v.vaccineName.trim(),
          dateGiven: v.date,
          nextDue: v.needsBooster ? v.nextDue : undefined,
          clinic: v.clinic.trim(),
          notes: v.notes.trim(),
        });
        if (v.needsBooster && v.addReminder) {
          const due = parseLocal(v.nextDue);
          due.setHours(10, 0, 0, 0);
          careRepository.saveReminder({ petId, title: `${v.vaccineName.trim()} booster`, category: 'vaccination', due: toISODateTime(due), recurrence: 'none', notes: `Due at ${v.clinic.trim()}` });
        }
      } else if (type === 'visit') {
        healthRepository.saveVisit({
          petId,
          dateTime: `${v.date}T${v.time}:00`,
          clinic: v.clinic.trim(),
          reason: v.reason.trim(),
          notes: v.notes.trim(),
          prescribed: v.prescribed.trim() || undefined,
          followUp: v.followUp || undefined,
        });
      }
    });
    return { ok, vaccination };
  };

  return { ...form, type, pet, today, save };
}
