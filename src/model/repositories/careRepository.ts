/**
 * MODEL: care reminders and appointments, stored in Supabase (tables reminders, appointments).
 * Reads come from the local cache; writes go to Supabase first and update the cache on success.
 */
import { toISODateTime } from '../entities/dates';
import { nextOccurrence } from '../entities/rules';
import type { Appointment, Reminder } from '../entities/types';
import type { DataSource } from '../datasource/DataSource';
import { dataSource } from '../datasource/MemoryDataSource';
import { appointmentToRow, reminderToRow, rowToAppointment, rowToReminder } from '../datasource/rowMappers';
import { supabase } from '../datasource/supabaseClient';
import { requireUserId } from '../datasource/userDataSync';

export type ReminderInput = Omit<Reminder, 'id' | 'completed'> & { id?: string; completed?: boolean };
export type AppointmentInput = Omit<Appointment, 'id' | 'status'> & { id?: string; status?: Appointment['status'] };

export function createCareRepository(ds: DataSource, db = supabase) {
  async function writeReminder(r: Omit<Reminder, 'id'> & { id?: string }): Promise<Reminder> {
    const userId = await requireUserId();
    const row = reminderToRow(r, userId);
    const request = r.id ? db.from('reminders').update(row).eq('id', r.id) : db.from('reminders').insert(row);
    const { data, error } = await request.select().single();
    if (error) throw error;
    const item = rowToReminder(data);
    ds.upsert('reminders', item);
    return item;
  }

  async function patchAppointment(id: string, patch: Partial<Appointment>): Promise<void> {
    const a = ds.snapshot().appointments.find((x) => x.id === id);
    if (!a) return;
    const next = { ...a, ...patch };
    const { error } = await db.from('appointments').update(appointmentToRow(next)).eq('id', id);
    if (error) throw error;
    ds.upsert('appointments', next);
  }

  return {
    reminders: (): Reminder[] => [...ds.snapshot().reminders].sort((a, b) => a.due.localeCompare(b.due)),
    reminder: (id: string) => ds.snapshot().reminders.find((r) => r.id === id),
    appointments: (): Appointment[] => [...ds.snapshot().appointments].sort((a, b) => a.dateTime.localeCompare(b.dateTime)),
    appointment: (id: string) => ds.snapshot().appointments.find((a) => a.id === id),

    saveReminder: (r: ReminderInput): Promise<Reminder> => writeReminder({ ...r, completed: r.completed ?? false }),

    /** Marks a reminder done; a repeating reminder also gets its next occurrence created. */
    async complete(id: string, now: Date = new Date()): Promise<void> {
      const r = ds.snapshot().reminders.find((x) => x.id === id);
      if (!r || r.completed) return;
      await writeReminder({ ...r, completed: true, completedAt: toISODateTime(now) });
      const next = nextOccurrence(r.due, r.recurrence);
      if (next) await writeReminder({ ...r, id: undefined, due: next, completed: false, completedAt: undefined });
    },

    async reopen(id: string): Promise<void> {
      const r = ds.snapshot().reminders.find((x) => x.id === id);
      if (r) await writeReminder({ ...r, completed: false, completedAt: undefined });
    },

    async removeReminder(id: string): Promise<void> {
      const { error } = await db.from('reminders').delete().eq('id', id);
      if (error) throw error;
      ds.remove('reminders', id);
    },

    async saveAppointment(a: AppointmentInput): Promise<Appointment> {
      const row = appointmentToRow({ ...a, status: a.status ?? 'scheduled' });
      const request = a.id ? db.from('appointments').update(row).eq('id', a.id) : db.from('appointments').insert(row);
      const { data, error } = await request.select().single();
      if (error) throw error;
      const item = rowToAppointment(data);
      ds.upsert('appointments', item);
      return item;
    },
    setAppointmentStatus: (id: string, status: Appointment['status']) => patchAppointment(id, { status }),
    async removeAppointment(id: string): Promise<void> {
      const { error } = await db.from('appointments').delete().eq('id', id);
      if (error) throw error;
      ds.remove('appointments', id);
    },
  };
}

export const careRepository = createCareRepository(dataSource);
