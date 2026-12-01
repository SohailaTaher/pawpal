import { useMemo, useState } from 'react';
import { isValidISODate, toISODate } from '@/model/entities/dates';
import type { LostFoundReport, ReportType, Species } from '@/model/entities/types';
import { communityRepository } from '@/model/repositories/communityRepository';
import { first, rules, useDatabase, useForm, type Errors } from './shared';

export function useLostFoundViewModel() {
  const db = useDatabase();
  const [filter, setFilter] = useState<ReportType | 'all'>('all');
  const [species, setSpecies] = useState<Species | 'all'>('all');
  const [query, setQuery] = useState('');
  const [showResolved, setShowResolved] = useState(false);
  const [expandedId, setExpandedId] = useState<string | undefined>();
  return useMemo(() => {
    const q = query.trim().toLowerCase();
    const all = communityRepository.reports();
    const reports = all
      .filter((r) => filter === 'all' || r.type === filter)
      .filter((r) => species === 'all' || r.species === species)
      .filter((r) => showResolved || !r.resolved)
      .filter((r) => !q || `${r.petName ?? ''} ${r.breed ?? ''} ${r.colour} ${r.lastSeenArea} ${r.description}`.toLowerCase().includes(q));
    return {
      reports,
      counts: { lost: all.filter((r) => r.type === 'lost' && !r.resolved).length, found: all.filter((r) => r.type === 'found' && !r.resolved).length },
      filter,
      setFilter,
      species,
      setSpecies,
      query,
      setQuery,
      showResolved,
      setShowResolved,
      expandedId,
      toggle: (id: string) => setExpandedId((cur) => (cur === id ? undefined : id)),
    };
  }, [db, filter, species, query, showResolved, expandedId]); // eslint-disable-line react-hooks/exhaustive-deps
}

export function useReportDetailsViewModel(id: string) {
  const db = useDatabase();
  return useMemo(() => {
    const report = communityRepository.report(id);
    if (!report) return { report: undefined } as const;
    const matches = communityRepository
      .reports()
      .filter((r) => r.id !== report.id && !r.resolved && r.type !== report.type && r.species === report.species)
      .slice(0, 3);
    return {
      report,
      matches,
      showPhone: !report.isMine || db.owner.preferences.showPhoneOnReports,
      setResolved: (resolved: boolean) => communityRepository.setResolved(report.id, resolved),
      remove: () => communityRepository.remove(report.id),
    };
  }, [db, id]);
}

export interface ReportFormValues {
  type: ReportType;
  petName: string;
  species: Species;
  breed: string;
  colour: string;
  furHex: string;
  lastSeenArea: string;
  seenDate: string;
  description: string;
  contactName: string;
  contactPhone: string;
}

export function validateReport(v: ReportFormValues, today: string): Errors<ReportFormValues> {
  return {
    petName: first(
      v.type === 'lost' ? rules.required(v.petName, 'Pet name') : undefined,
      rules.maxLength(v.petName, 20, 'Pet name'),
    ),
    breed: rules.maxLength(v.breed, 40, 'Breed'),
    colour: first(rules.required(v.colour, 'Colour'), rules.maxLength(v.colour, 60, 'Colour')),
    lastSeenArea: first(rules.required(v.lastSeenArea, 'Place'), rules.maxLength(v.lastSeenArea, 80, 'Place')),
    seenDate: !isValidISODate(v.seenDate) ? 'Choose a date.' : v.seenDate > today ? 'The date cannot be in the future.' : undefined,
    description: first(rules.minLength(v.description, 10, 'Description'), rules.maxLength(v.description, 300, 'Description')),
    contactName: first(rules.required(v.contactName, 'Contact name'), rules.maxLength(v.contactName, 40, 'Contact name')),
    contactPhone: rules.phone(v.contactPhone),
  };
}

export function usePostReportViewModel() {
  const db = useDatabase();
  const today = toISODate(new Date());
  const form = useForm<ReportFormValues>(
    {
      type: 'lost',
      petName: '',
      species: 'dog',
      breed: '',
      colour: '',
      furHex: '#E2A85F',
      lastSeenArea: '',
      seenDate: today,
      description: '',
      contactName: db.owner.name,
      contactPhone: db.owner.phone,
    },
    (v) => validateReport(v, today),
  );

  const post = (): LostFoundReport | undefined => {
    let saved: LostFoundReport | undefined;
    form.submit((v) => {
      saved = communityRepository.create({
        type: v.type,
        petName: v.petName.trim() || undefined,
        species: v.species,
        breed: v.breed.trim() || undefined,
        colour: v.colour.trim(),
        furHex: v.furHex,
        lastSeenArea: v.lastSeenArea.trim(),
        seenDate: v.seenDate,
        description: v.description.trim(),
        contactName: v.contactName.trim(),
        contactPhone: v.contactPhone.trim(),
      });
    });
    return saved;
  };

  return { ...form, today, post };
}
