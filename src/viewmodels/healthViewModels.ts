import { useMemo, useState } from 'react';
import { addDays, addMonths, isValidISODate, parseLocal, toISODate, toISODateTime } from '@/model/entities/dates';
import { latestVaccinations, medicationStatus, vaccineStatus, wellnessLevel, type VaccineStatus } from '@/model/entities/rules';
import type { Frequency, Medication, Recurrence, Vaccination } from '@/model/entities/types';
import { buildAgenda } from './agenda';
import { careRepository } from '@/model/repositories/careRepository';
import { healthRepository } from '@/model/repositories/healthRepository';
import { petRepository } from '@/model/repositories/petRepository';
import { attempt, first, rules, useDatabase, useForm, useNow, useServerAction, type Errors } from './shared';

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
      remove: (id: string) => attempt(() => healthRepository.removeVaccination(id), 'Could not delete this record. Please try again.'),
    };
  }, [db, petId]); // eslint-disable-line react-hooks/exhaustive-deps
}

export function useVisitsViewModel(petId: string) {
  const db = useDatabase();
  return useMemo(
    () => ({
      pet: petRepository.get(petId),
      visits: healthRepository.visits(petId),
      remove: (id: string) => attempt(() => healthRepository.removeVisit(id), 'Could not delete this visit. Please try again.'),
    }),
    [db, petId], // eslint-disable-line react-hooks/exhaustive-deps
  );
}

export type RecordType = 'vaccination' | 'visit' | 'medication';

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
  medName: string;
  dosage: string;
  frequency: Frequency;
  hasEndDate: boolean;
  endDate: string;
  addMedReminder: boolean;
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
    case 'medication':
      return {
        medName: first(rules.required(v.medName, 'Medication name'), rules.maxLength(v.medName, 40, 'Medication name')),
        dosage: first(rules.required(v.dosage, 'Dosage'), rules.maxLength(v.dosage, 40, 'Dosage')),
        date: dateErr,
        time: /^\d{2}:\d{2}$/.test(v.time) ? undefined : 'Choose a dose time.',
        endDate: v.hasEndDate
          ? !isValidISODate(v.endDate)
            ? 'Choose when the course ends.'
            : v.endDate < v.date
              ? 'End date cannot be before the start date.'
              : undefined
          : undefined,
        notes: rules.maxLength(v.notes, 200, 'Instructions'),
      };
  }
}

const FREQUENCY_RECURRENCE: Record<Frequency, Recurrence> = {
  'once-daily': 'daily',
  'twice-daily': 'daily',
  weekly: 'weekly',
  monthly: 'monthly',
};

/** Next dose at or after `from`, stepping from the course's start date and dose time. */
export function nextDoseFrom(startDate: string, time: string, frequency: Frequency, from: Date = new Date()): string {
  let d = parseLocal(`${startDate}T${time}`);
  const step = (x: Date) =>
    frequency === 'twice-daily'
      ? new Date(x.getTime() + 12 * 3_600_000)
      : frequency === 'once-daily'
        ? addDays(x, 1)
        : frequency === 'weekly'
          ? addDays(x, 7)
          : addMonths(x, 1);
  for (let i = 0; d < from && i < 2000; i++) d = step(d);
  return toISODateTime(d);
}

export function useHealthRecordFormViewModel(petId: string, type: RecordType = 'vaccination', medicationId?: string) {
  const today = toISODate(new Date());
  const pet = petRepository.get(petId);
  const lastClinic = healthRepository.visits(petId)[0]?.clinic ?? '';
  const existingMed = medicationId ? healthRepository.medications().find((m) => m.id === medicationId) : undefined;

  const form = useForm<RecordFormValues>(
    {
      date: existingMed?.startDate ?? today,
      time: existingMed?.nextDose?.slice(11, 16) ?? (type === 'medication' ? '09:00' : '10:00'),
      clinic: lastClinic,
      notes: existingMed?.instructions ?? '',
      vaccineName: '',
      needsBooster: true,
      nextDue: '',
      addReminder: true,
      reason: '',
      prescribed: '',
      followUp: '',
      medName: existingMed?.name ?? '',
      dosage: existingMed?.dosage ?? '',
      frequency: existingMed?.frequency ?? 'once-daily',
      hasEndDate: existingMed ? !!existingMed.endDate : false,
      endDate: existingMed?.endDate ?? '',
      addMedReminder: !existingMed,
    },
    (v) => validateRecord(type, v, today),
  );

  const server = useServerAction();

  /** Validates, then saves to Supabase. ok is false when the form is invalid or the server failed. */
  const save = async (): Promise<{ ok: boolean; vaccination?: Vaccination; medication?: Medication; reminderAdded?: boolean }> => {
    let values: RecordFormValues | undefined;
    form.submit((v) => {
      values = v;
    });
    if (!values) return { ok: false };
    const v = values;

    if (type === 'vaccination') {
      const vaccination = await server.run(() =>
        healthRepository.saveVaccination({
          petId,
          name: v.vaccineName.trim(),
          dateGiven: v.date,
          nextDue: v.needsBooster ? v.nextDue : undefined,
          clinic: v.clinic.trim(),
          notes: v.notes.trim(),
        }),
      );
      if (!vaccination) return { ok: false };
      let reminderAdded = false;
      if (v.needsBooster && v.addReminder) {
        const due = parseLocal(v.nextDue);
        due.setHours(10, 0, 0, 0);
        // The vaccination is already saved, so a failed reminder is reported but does not undo it.
        reminderAdded = !(await attempt(() =>
          careRepository.saveReminder({ petId, title: `${v.vaccineName.trim()} booster`, category: 'vaccination', due: toISODateTime(due), recurrence: 'none', notes: `Due at ${v.clinic.trim()}` }),
        ));
      }
      return { ok: true, vaccination, reminderAdded };
    }

    if (type === 'visit') {
      const visit = await server.run(() =>
        healthRepository.saveVisit({
          petId,
          dateTime: `${v.date}T${v.time}:00`,
          clinic: v.clinic.trim(),
          reason: v.reason.trim(),
          notes: v.notes.trim(),
          prescribed: v.prescribed.trim() || undefined,
          followUp: v.followUp || undefined,
        }),
      );
      return { ok: !!visit };
    }

    const endDate = v.hasEndDate ? v.endDate : undefined;
    const finished = !!endDate && endDate < today;
    const medication = await server.run(() =>
      healthRepository.saveMedication({
        id: existingMed?.id,
        petId,
        name: v.medName.trim(),
        dosage: v.dosage.trim(),
        frequency: v.frequency,
        startDate: v.date,
        endDate,
        nextDose: finished ? undefined : nextDoseFrom(v.date, v.time, v.frequency),
        instructions: v.notes.trim(),
      }),
    );
    if (!medication) return { ok: false };
    let reminderAdded = false;
    const firstDose = medication.nextDose;
    if (v.addMedReminder && firstDose) {
      reminderAdded = !(await attempt(() => careRepository.saveReminder({
        petId,
        title: `Give ${medication.name}`.slice(0, 40),
        category: 'medication',
        due: firstDose,
        recurrence: FREQUENCY_RECURRENCE[v.frequency],
        notes: `${medication.dosage}${medication.instructions ? ` · ${medication.instructions}` : ''}`.slice(0, 200),
      })));
    }
    return { ok: true, medication, reminderAdded };
  };

  return { ...form, type, pet, today, save, isEdit: !!existingMed, busy: server.busy, serverError: server.serverError };
}

/** Resolves which pet a record is for and which record types are allowed (route params may be missing). */
export function useRecordTargetViewModel(petId?: string, medicationId?: string) {
  const db = useDatabase();
  const med = medicationId ? db.medications.find((m) => m.id === medicationId) : undefined;
  const resolved = med?.petId ?? (db.pets.some((p) => p.id === petId) ? petId : undefined);
  return { pets: db.pets, petId: resolved, medicationFound: !medicationId || !!med };
}

export function useMedicationsViewModel(initialPetId?: string) {
  const db = useDatabase();
  const now = useNow();
  const [petFilter, setPetFilter] = useState<string>(initialPetId ?? 'all');
  return useMemo(() => {
    const petName = (id: string) => db.pets.find((p) => p.id === id)?.name ?? 'Pet';
    const all = healthRepository
      .medications()
      .filter((m) => petFilter === 'all' || m.petId === petFilter)
      .map((m) => ({ m, petName: petName(m.petId), status: medicationStatus(m, now) }));
    const active = all
      .filter((x) => x.status === 'active')
      .sort((a, b) => (a.m.nextDose ?? '9').localeCompare(b.m.nextDose ?? '9'));
    const completed = all
      .filter((x) => x.status === 'completed')
      .sort((a, b) => (b.m.endDate ?? '').localeCompare(a.m.endDate ?? ''));
    return {
      pets: db.pets,
      petFilter,
      setPetFilter,
      active,
      completed,
      total: all.length,
      /** Records a dose and moves to the next one. Returns an error message, or undefined when saved. */
      giveDose(id: string) {
        const m = healthRepository.medications().find((x) => x.id === id);
        if (!m || !m.nextDose) return Promise.resolve(undefined);
        const after = new Date(parseLocal(m.nextDose).getTime() + 60_000);
        const next = nextDoseFrom(m.startDate, m.nextDose.slice(11, 16), m.frequency, after);
        const ended = !!m.endDate && next.slice(0, 10) > m.endDate;
        return attempt(() => healthRepository.saveMedication({ ...m, nextDose: ended ? undefined : next }), 'Could not record this dose. Please try again.');
      },
      remove: (id: string) => attempt(() => healthRepository.removeMedication(id), 'Could not delete this medication. Please try again.'),
    };
  }, [db, petFilter]); // eslint-disable-line react-hooks/exhaustive-deps
}

export function useHealthCentreViewModel(initialPetId?: string) {
  const db = useDatabase();
  const now = useNow();
  const [picked, setPetId] = useState<string | undefined>(initialPetId);
  const petId = db.pets.some((p) => p.id === picked) ? picked : db.pets[0]?.id;

  return useMemo(() => {
    const overview = db.pets.map((p) => {
      const agenda = buildAgenda(db, now, { petId: p.id, days: 7 });
      const overdue = agenda.filter((a) => a.status === 'overdue').length;
      const soon = agenda.filter((a) => a.status === 'today' || a.status === 'due-soon').length;
      return { pet: p, level: wellnessLevel(overdue, soon), overdue };
    });
    const pet = petId ? petRepository.get(petId) : undefined;
    if (!pet) return { pets: db.pets, overview, pet: undefined, setPetId } as const;

    const vaccines = latestVaccinations(healthRepository.vaccinations(pet.id)).map((v) => vaccineStatus(v, now));
    const meds = healthRepository.medications(pet.id);
    const visits = healthRepository.visits(pet.id);
    const nextAppointment = careRepository
      .appointments()
      .find((a) => a.petId === pet.id && a.status === 'scheduled' && parseLocal(a.dateTime) >= now);
    const agenda = buildAgenda(db, now, { petId: pet.id, days: 14 }).filter((a) => a.category !== 'feeding' && a.category !== 'exercise');

    return {
      pets: db.pets,
      overview,
      pet,
      setPetId,
      vaccines: {
        total: vaccines.length,
        overdue: vaccines.filter((s) => s === 'overdue').length,
        dueSoon: vaccines.filter((s) => s === 'due-soon').length,
      },
      activeMeds: meds.filter((m) => medicationStatus(m, now) === 'active'),
      visitsTotal: visits.length,
      lastVisit: visits[0],
      nextAppointment,
      agenda: agenda.slice(0, 5),
      level: overview.find((o) => o.pet.id === pet.id)?.level ?? 'great',
    };
  }, [db, petId]); // eslint-disable-line react-hooks/exhaustive-deps
}
