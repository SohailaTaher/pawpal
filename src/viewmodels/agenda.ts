import { addDays, daysBetween, isSameDay, parseLocal } from '@/model/entities/dates';
import { latestVaccinations, reminderBucket, vaccineStatus } from '@/model/entities/rules';
import type { CareCategory } from '@/model/entities/types';
import type { Database } from '@/model/datasource/sampleData';

export type AgendaStatus = 'overdue' | 'today' | 'due-soon' | 'upcoming';

export interface AgendaItem {
  id: string;
  kind: 'reminder' | 'vaccination' | 'appointment';
  title: string;
  petId: string;
  petName: string;
  when: string;
  hasTime: boolean;
  status: AgendaStatus;
  category: CareCategory;
  href: string;
}

export function buildAgenda(db: Database, now: Date, opts: { petId?: string; days?: number } = {}): AgendaItem[] {
  const horizon = addDays(now, opts.days ?? 30);
  const petName = (id: string) => db.pets.find((p) => p.id === id)?.name ?? 'Pet';
  const forPet = (id: string) => !opts.petId || opts.petId === id;
  const items: AgendaItem[] = [];

  for (const r of db.reminders) {
    if (!forPet(r.petId) || r.completed) continue;
    const due = parseLocal(r.due);
    if (due > horizon) continue;
    const b = reminderBucket(r, now);
    items.push({
      id: r.id,
      kind: 'reminder',
      title: r.title,
      petId: r.petId,
      petName: petName(r.petId),
      when: r.due,
      hasTime: true,
      status: b === 'overdue' ? 'overdue' : b === 'today' ? 'today' : 'upcoming',
      category: r.category,
      href: '/reminders',
    });
  }

  const covered = new Set(
    db.reminders.filter((r) => !r.completed && r.category === 'vaccination').map((r) => `${r.petId}:${r.title.toLowerCase()}`),
  );
  for (const v of latestVaccinations(db.vaccinations.filter((x) => forPet(x.petId)))) {
    if (!v.nextDue) continue;
    const s = vaccineStatus(v, now);
    if (s === 'up-to-date' || s === 'complete') continue;
    const already = [...covered].some((c) => c.startsWith(`${v.petId}:`) && c.includes(v.name.toLowerCase()));
    if (already) continue;
    items.push({
      id: v.id,
      kind: 'vaccination',
      title: `${v.name} vaccine due`,
      petId: v.petId,
      petName: petName(v.petId),
      when: v.nextDue,
      hasTime: false,
      status: s === 'overdue' ? 'overdue' : isSameDay(parseLocal(v.nextDue), now) ? 'today' : 'due-soon',
      category: 'vaccination',
      href: `/health/vaccinations?petId=${v.petId}`,
    });
  }

  for (const a of db.appointments) {
    if (!forPet(a.petId) || a.status !== 'scheduled') continue;
    const d = parseLocal(a.dateTime);
    if (d > horizon) continue;
    const days = daysBetween(now, d);
    items.push({
      id: a.id,
      kind: 'appointment',
      title: `${a.clinicName}`,
      petId: a.petId,
      petName: petName(a.petId),
      when: a.dateTime,
      hasTime: true,
      status: d < now ? 'overdue' : days === 0 ? 'today' : 'upcoming',
      category: a.type === 'grooming' ? 'grooming' : a.type === 'vaccination' ? 'vaccination' : 'vet',
      href: `/pet/${a.petId}`,
    });
  }

  const rank: Record<AgendaStatus, number> = { overdue: 0, today: 1, 'due-soon': 2, upcoming: 3 };
  return items.sort((a, b) => rank[a.status] - rank[b.status] || a.when.localeCompare(b.when));
}
