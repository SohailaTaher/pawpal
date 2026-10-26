import { useCallback, useState, useSyncExternalStore } from 'react';
import { dataSource } from '@/model/datasource/MemoryDataSource';

export function useDatabase() {
  return useSyncExternalStore(dataSource.subscribe, dataSource.snapshot, dataSource.snapshot);
}

export function useNow() {
  return new Date();
}

export type Errors<T> = Partial<Record<keyof T, string>>;

export function useForm<T extends object>(initial: T, validate: (values: T) => Errors<T>) {
  const [values, setValues] = useState<T>(initial);
  const [submitted, setSubmitted] = useState(false);
  const errors: Errors<T> = submitted ? validate(values) : {};

  const set = useCallback(<K extends keyof T>(key: K, value: T[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
  }, []);

  const submit = (onValid: (values: T) => void): boolean => {
    setSubmitted(true);
    const e = validate(values);
    if (Object.values(e).some(Boolean)) return false;
    onValid(values);
    return true;
  };

  return { values, set, setValues, errors, submit, hasErrors: Object.values(errors).some(Boolean) };
}

export const rules = {
  required: (v: string, label: string) => (!v || !v.trim() ? `${label} is required.` : undefined),
  maxLength: (v: string, max: number, label: string) => (v.trim().length > max ? `${label} must be ${max} characters or fewer.` : undefined),
  minLength: (v: string, min: number, label: string) => (v.trim().length < min ? `${label} needs at least ${min} characters.` : undefined),
  phone: (v: string) => (!/^\+?[0-9 ]{8,17}$/.test(v.trim()) ? 'Enter a valid phone number (digits, spaces and an optional +).' : undefined),
};

export const first = (...messages: (string | undefined)[]) => messages.find(Boolean);
