import { ownerRepository } from './ownerRepository';

export interface Session {
  signedIn: boolean;
  email?: string;
}

let session: Session = { signedIn: false };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const authRepository = {
  get: (): Session => session,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  signIn(email: string) {
    session = { signedIn: true, email: email.trim().toLowerCase() };
    emit();
  },
  signUp(name: string, email: string) {
    ownerRepository.update({ name: name.trim(), email: email.trim().toLowerCase() });
    this.signIn(email);
  },
  signOut() {
    session = { signedIn: false };
    emit();
  },
};
