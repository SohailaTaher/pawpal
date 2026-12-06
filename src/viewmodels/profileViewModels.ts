import { useMemo } from 'react';
import type { OwnerPreferences } from '@/model/entities/types';
import { authRepository } from '@/model/repositories/authRepository';
import { ownerRepository } from '@/model/repositories/ownerRepository';
import { attempt, first, rules, useDatabase, useForm, useServerAction, type Errors } from './shared';

export interface ProfileFormValues {
  name: string;
  email: string;
  phone: string;
  city: string;
}

export function validateProfile(v: ProfileFormValues): Errors<ProfileFormValues> {
  return {
    name: first(rules.required(v.name, 'Name'), rules.minLength(v.name, 2, 'Name'), rules.maxLength(v.name, 40, 'Name')),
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

  const server = useServerAction();
  // Email is the sign-in address (managed by Supabase Auth), so it is shown but not edited here.
  const dirty =
    form.values.phone !== owner.phone ||
    form.values.city !== owner.city;

  return {
    ...form,
    owner,
    prefs: owner.preferences,
    stats,
    dirty,
    busy: server.busy,
    serverError: server.serverError,
    /** Validates, then saves to the profiles table. Resolves true when saved. */
    save: async (): Promise<boolean> => {
      let values: ProfileFormValues | undefined;
      form.submit((v) => {
        values = v;
      });
      if (!values) return false;
      const v = values;
      const saved = await server.run(async () => {
        await ownerRepository.update({ name: v.name.trim(), phone: v.phone.trim(), city: v.city.trim() });
        return true;
      });
      return !!saved;
    },
    reset: () => form.setValues({ name: owner.name, email: owner.email, phone: owner.phone, city: owner.city }),
    /** Returns an error message, or undefined when saved. */
    setPreference: <K extends keyof OwnerPreferences>(key: K, value: OwnerPreferences[K]) =>
      attempt(() => ownerRepository.updatePreferences({ [key]: value } as Partial<OwnerPreferences>), 'Could not save this setting. Please try again.'),
    signOut: () => attempt(() => authRepository.signOut(), 'Could not sign out. Please try again.'),
  };
}
