import { useMemo, useState } from 'react';
import type { Service } from '@/model/entities/types';
import { exploreRepository } from '@/model/repositories/exploreRepository';
import { useDatabase } from './shared';

export type VetFilter = 'all' | 'vet' | 'emergency';
const isVet = (s: Service) => s.category === 'vet' || s.category === 'emergency';

export function useNearbyVetsViewModel(focusId?: string) {
  const db = useDatabase();
  const [filter, setFilter] = useState<VetFilter>('all');
  const [pick, setPick] = useState<{ focus?: string; id?: string }>({ focus: focusId });
  const selectedId = pick.focus === focusId ? (pick.id ?? focusId) : focusId;
  const setSelectedId = (id: string) => setPick({ focus: focusId, id });

  return useMemo(() => {
    const vets = exploreRepository
      .services()
      .filter(isVet)
      .filter((s) => filter === 'all' || s.category === filter)
      .sort((a, b) => a.sampleDistanceKm - b.sampleDistanceKm);
    const selected = vets.find((s) => s.id === selectedId) ?? vets[0];
    return { vets, filter, setFilter, selected, setSelectedId, city: db.owner.city };
  }, [db, filter, selectedId]); // eslint-disable-line react-hooks/exhaustive-deps
}

export function useVetDetailsViewModel(id: string) {
  const db = useDatabase();
  return useMemo(() => {
    const vet = exploreRepository.service(id);
    return { vet: vet && isVet(vet) ? vet : undefined };
  }, [db, id]); // eslint-disable-line react-hooks/exhaustive-deps
}
