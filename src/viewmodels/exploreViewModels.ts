import { useMemo, useState } from 'react';
import type { ProductCategory, ServiceCategory, Species } from '@/model/entities/types';
import { exploreRepository } from '@/model/repositories/exploreRepository';
import { BOOKABLE_CATEGORIES } from './careViewModels';
import { useDatabase } from './shared';

export function useExploreViewModel(initialCategory?: ServiceCategory) {
  const db = useDatabase();
  const [category, setCategory] = useState<ServiceCategory | 'all'>(initialCategory ?? 'all');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | undefined>();

  return useMemo(() => {
    const all = exploreRepository.services();
    const q = query.trim().toLowerCase();
    const services = all
      .filter((s) => category === 'all' || s.category === category)
      .filter((s) => !q || `${s.name} ${s.area} ${s.offers.join(' ')}`.toLowerCase().includes(q))
      .sort((a, b) => a.sampleDistanceKm - b.sampleDistanceKm)
      .map((s) => ({
        service: s,
        isVet: s.category === 'vet' || s.category === 'emergency',
        bookable: BOOKABLE_CATEGORIES.includes(s.category),
        sellsSupplies: s.category === 'shop' || s.category === 'food',
      }));
    const counts = all.reduce<Partial<Record<ServiceCategory, number>>>((acc, s) => ({ ...acc, [s.category]: (acc[s.category] ?? 0) + 1 }), {});
    return {
      services,
      total: all.length,
      counts,
      categories: (Object.keys(counts) as ServiceCategory[]),
      category,
      setCategory,
      query,
      setQuery,
      expandedId,
      toggle: (id: string) => setExpandedId((cur) => (cur === id ? undefined : id)),
      clearFilters: () => {
        setCategory('all');
        setQuery('');
      },
      city: db.owner.city,
    };
  }, [db, category, query, expandedId]);
}

export type ShopSpeciesFilter = Species | 'all';

export function useShopViewModel() {
  const db = useDatabase();
  const [category, setCategory] = useState<ProductCategory | 'all'>('all');
  const [species, setSpecies] = useState<ShopSpeciesFilter>('all');
  const [query, setQuery] = useState('');

  return useMemo(() => {
    const all = exploreRepository.products();
    const q = query.trim().toLowerCase();
    const products = all
      .filter((p) => category === 'all' || p.category === category)
      .filter((p) => species === 'all' || p.forSpecies.includes(species))
      .filter((p) => !q || `${p.name} ${p.description}`.toLowerCase().includes(q));
    const essentials = exploreRepository.essentials();
    const done = essentials.filter((e) => e.checked).length;
    return {
      products,
      total: all.length,
      categories: [...new Set(all.map((p) => p.category))],
      petSpecies: [...new Set(db.pets.map((p) => p.species))],
      category,
      setCategory,
      species,
      setSpecies,
      query,
      setQuery,
      clearFilters: () => {
        setCategory('all');
        setSpecies('all');
        setQuery('');
      },
      essentials,
      essentialsProgress: { done, total: essentials.length },
      toggleEssential: (id: string) => exploreRepository.toggleEssential(id),
      shops: exploreRepository.services().filter((s) => s.category === 'shop' || s.category === 'food'),
    };
  }, [db, category, species, query]);
}
