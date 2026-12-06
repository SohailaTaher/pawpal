import { useSyncExternalStore } from 'react';
import { friendlyError } from '@/model/entities/errors';
import { authRepository } from '@/model/repositories/authRepository';
import { first, rules, useForm, useServerAction, type Errors } from './shared';

export function useSession() {
  const session = useSyncExternalStore(authRepository.subscribe, authRepository.get, authRepository.get);
  return {
    ...session,
    loading: session.status === 'loading',
    signOut: async (): Promise<string | undefined> => {
      try {
        await authRepository.signOut();
        return undefined;
      } catch (e) {
        return friendlyError(e, 'Could not sign out. Please try again.');
      }
    },
  };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const authRules = {
  email: (v: string) => first(rules.required(v, 'Email'), EMAIL.test(v.trim()) ? undefined : 'Enter a valid email address.'),
  password: (v: string) =>
    !v
      ? 'Password is required.'
      : v.length < 8
        ? 'Use at least 8 characters.'
        : !/[A-Za-z]/.test(v) || !/\d/.test(v)
          ? 'Include at least one letter and one number.'
          : undefined,
};

export function passwordStrength(v: string): 0 | 1 | 2 | 3 {
  if (!v) return 0;
  let score = 0;
  if (v.length >= 8) score++;
  if (/[A-Za-z]/.test(v) && /\d/.test(v)) score++;
  if (v.length >= 12 || /[^A-Za-z0-9]/.test(v)) score++;
  return score as 0 | 1 | 2 | 3;
}


export interface SignInValues {
  email: string;
  password: string;
}

export function validateSignIn(v: SignInValues): Errors<SignInValues> {
  return { email: authRules.email(v.email), password: v.password ? undefined : 'Password is required.' };
}

export function useSignInViewModel() {
  const form = useForm<SignInValues>({ email: '', password: '' }, validateSignIn);
  const server = useServerAction();
  return {
    ...form,
    busy: server.busy,
    serverError: server.serverError,
    signIn: () => form.submit((v) => void server.run(() => authRepository.signIn(v.email, v.password))),
  };
}

export interface SignUpValues {
  name: string;
  email: string;
  password: string;
  confirm: string;
  agreed: boolean;
}

export function validateSignUp(v: SignUpValues): Errors<SignUpValues> {
  return {
    name: first(rules.required(v.name, 'Full name'), rules.minLength(v.name, 2, 'Full name'), rules.maxLength(v.name, 40, 'Full name')),
    email: authRules.email(v.email),
    password: authRules.password(v.password),
    confirm: !v.confirm ? 'Please confirm your password.' : v.confirm !== v.password ? 'Passwords do not match.' : undefined,
    agreed: v.agreed ? undefined : 'Please accept the terms to continue.',
  };
}

export function useSignUpViewModel() {
  const form = useForm<SignUpValues>({ name: '', email: '', password: '', confirm: '', agreed: false }, validateSignUp);
  const server = useServerAction();
  return {
    ...form,
    strength: passwordStrength(form.values.password),
    busy: server.busy,
    serverError: server.serverError,
    signUp: () => form.submit((v) => void server.run(() => authRepository.signUp(v.name, v.email, v.password))),
  };
}
