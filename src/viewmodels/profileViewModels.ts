import { useMemo } from 'react';
import type { OwnerPreferences } from '@/model/entities/types';
import { authRepository } from '@/model/repositories/authRepository';
import { ownerRepository } from '@/model/repositories/ownerRepository';
import { authRules } from './authViewModels';
import { first, rules, useDatabase, useForm, type Errors } from './shared';

export interface ProfileFormValues {
  name: string;
  email: string;
  phone: string;
  city: string;
}

export function validateProfile(v: ProfileFormValues): Errors<ProfileFormValues> {
  return {
    name: first(rules.required(v.name, 'Name'), rules.minLength(v.name, 2, 'Name'), rules.maxLength(v.name, 40, 'Name')),
    email: authRules.email(v.email),
    phone: v.phone.trim() ? rules.phone(v.phone) : 'Phone number is required.',
    city: first(rules.required(v.city, 'City / area'), rules.maxLength(v.city, 60, 'City / area')),
  };
}

export const REMINDER_LEAD_OPTIONS = [0, 15, 30, 60, 120] as const;

export function useProfileViewModel() {
  const db = useDatabase();
  const owner = db.owner;
  const form = useForm<ProfileFormValues>(
    { name: owner.name, email: owner.email, phone: owner.phone, city: owner.city },
    validateProfile,
  );

  const stats = useMemo(
    () => ({
      pets: db.pets.length,
      reminders: db.reminders.filter((r) => !r.completed).length,
      reports: db.reports.filter((r) => r.isMine).length,
    }),
    [db],
  );

  const dirty =
    form.values.name !== owner.name ||
    form.values.email !== owner.email ||
    form.values.phone !== owner.phone ||
    form.values.city !== owner.city;

  return {
    ...form,
    owner,
    prefs: owner.preferences,
    stats,
    dirty,
    save: () =>
      form.submit((v) =>
        ownerRepository.update({ name: v.name.trim(), email: v.email.trim().toLowerCase(), phone: v.phone.trim(), city: v.city.trim() }),
      ),
    reset: () => form.setValues({ name: owner.name, email: owner.email, phone: owner.phone, city: owner.city }),
    setPreference: <K extends keyof OwnerPreferences>(key: K, value: OwnerPreferences[K]) =>
      ownerRepository.updatePreferences({ [key]: value } as Partial<OwnerPreferences>),
    signOut: () => authRepository.signOut(),
  };
}
