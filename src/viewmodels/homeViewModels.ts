import { useMemo } from 'react';
import { parseLocal, toISODate } from '@/model/entities/dates';
import { wellnessLevel } from '@/model/entities/rules';
import { careRepository } from '@/model/repositories/careRepository';
import { petRepository } from '@/model/repositories/petRepository';
import { buildAgenda } from './agenda';
import { attempt, useDatabase, useNow } from './shared';

export function useHomeViewModel() {
  const db = useDatabase();
  const now = useNow();
  return useMemo(() => {
    const hour = now.getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
    const agenda = buildAgenda(db, now, { days: 7 });
    const today = toISODate(now);
    const todays = careRepository.reminders().filter((r) => toISODate(parseLocal(r.due)) === today);
    const pets = petRepository.list().map((pet) => {
      const items = agenda.filter((a) => a.petId === pet.id);
      const overdue = items.filter((a) => a.status === 'overdue').length;
      const soon = items.filter((a) => a.status === 'today' || a.status === 'due-soon').length;
      return { pet, level: wellnessLevel(overdue, soon) };
    });
    const appointments = careRepository
      .appointments()
      .filter((a) => a.status === 'scheduled' && parseLocal(a.dateTime) >= now)
      .slice(0, 3)
      .map((a) => ({ a, petName: db.pets.find((p) => p.id === a.petId)?.name ?? 'Pet' }));
    return {
      greeting,
      ownerName: db.owner.name,
      city: db.owner.city,
      pets,
      agenda: agenda.slice(0, 5),
      counts: {
        overdue: agenda.filter((a) => a.status === 'overdue').length,
        today: agenda.filter((a) => a.status === 'today').length,
        week: agenda.length,
      },
      progress: { done: todays.filter((r) => r.completed).length, total: todays.length },
      appointments,
      openReports: db.reports.filter((r) => !r.resolved).length,
      completeReminder: (id: string) => attempt(() => careRepository.complete(id), 'Could not update this reminder. Please try again.'),
    };
  }, [db]); // eslint-disable-line react-hooks/exhaustive-deps
}
