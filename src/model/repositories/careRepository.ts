import { toISODateTime } from '../entities/dates';
import { nextOccurrence } from '../entities/rules';
import type { Appointment, Reminder } from '../entities/types';
import { newId, type DataSource } from '../datasource/DataSource';
import { dataSource } from '../datasource/MemoryDataSource';

export function createCareRepository(ds: DataSource) {
  return {
    reminders: (): Reminder[] => [...ds.snapshot().reminders].sort((a, b) => a.due.localeCompare(b.due)),
    reminder: (id: string) => ds.snapshot().reminders.find((r) => r.id === id),
    appointments: (): Appointment[] =>
      [...ds.snapshot().appointments].sort((a, b) => a.dateTime.localeCompare(b.dateTime)),
    appointment: (id: string) => ds.snapshot().appointments.find((a) => a.id === id),

    saveReminder(r: Omit<Reminder, 'id' | 'completed'> & { id?: string; completed?: boolean }): Reminder {
      const item: Reminder = { ...r, id: r.id ?? newId('rem'), completed: r.completed ?? false };
      ds.upsert('reminders', item);
      return item;
    },

    complete(id: string, now: Date = new Date()) {
      const r = ds.snapshot().reminders.find((x) => x.id === id);
      if (!r || r.completed) return;
      ds.upsert('reminders', { ...r, completed: true, completedAt: toISODateTime(now) });
      const next = nextOccurrence(r.due, r.recurrence);
      if (next) ds.upsert('reminders', { ...r, id: newId('rem'), due: next, completed: false, completedAt: undefined });
    },

    reopen(id: string) {
      const r = ds.snapshot().reminders.find((x) => x.id === id);
      if (r) ds.upsert('reminders', { ...r, completed: false, completedAt: undefined });
    },

    removeReminder: (id: string) => ds.remove('reminders', id),

    saveAppointment(a: Omit<Appointment, 'id' | 'status'> & { id?: string; status?: Appointment['status'] }): Appointment {
      const item: Appointment = { ...a, id: a.id ?? newId('apt'), status: a.status ?? 'scheduled' };
      ds.upsert('appointments', item);
      return item;
    },
    setAppointmentStatus(id: string, status: Appointment['status']) {
      const a = ds.snapshot().appointments.find((x) => x.id === id);
      if (a) ds.upsert('appointments', { ...a, status });
    },
    removeAppointment: (id: string) => ds.remove('appointments', id),
  };
}

export const careRepository = createCareRepository(dataSource);
