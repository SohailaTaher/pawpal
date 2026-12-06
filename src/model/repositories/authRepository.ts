/**
 * MODEL: user accounts with Supabase Auth.
 * Keeps the current session in memory for the UI (useSyncExternalStore) and
 * loads the user's profile (name, email) from the profiles table.
 */
import { supabase } from '../datasource/supabaseClient';
import { userDataSync } from '../datasource/userDataSync';
import { ownerRepository } from './ownerRepository';

export interface Session {
  status: 'loading' | 'signedIn' | 'signedOut';
  signedIn: boolean;
  userId?: string;
  email?: string;
  name?: string;
}

let session: Session = { status: 'loading', signedIn: false };
const listeners = new Set<() => void>();

function setSession(next: Session) {
  session = next;
  listeners.forEach((l) => l());
}

async function loadProfile(userId: string, email?: string) {
  const { data, error } = await supabase.from('profiles').select('name, email').eq('id', userId).maybeSingle();
  if (error) {
    console.warn('Could not load profile:', error.message);
    return;
  }
  const name = data?.name ?? '';
  // Only update if this user is still the one signed in.
  if (session.userId !== userId) return;
  setSession({ ...session, name });
  ownerRepository.setLocal({ name, email: data?.email || email || '' });
}

// Restore a saved session when the app starts, then follow every sign-in / sign-out.
supabase.auth
  .getSession()
  .then(({ data }) => {
    const user = data.session?.user;
    setSession(user ? { status: 'signedIn', signedIn: true, userId: user.id, email: user.email } : { status: 'signedOut', signedIn: false });
    if (user) {
      loadProfile(user.id, user.email);
      userDataSync.load(user.id);
    }
  })
  .catch(() => setSession({ status: 'signedOut', signedIn: false }));

supabase.auth.onAuthStateChange((_event, s) => {
  const user = s?.user;
  if (!user) {
    setSession({ status: 'signedOut', signedIn: false });
    userDataSync.clear();
    return;
  }
  const changedUser = user.id !== session.userId;
  setSession({ status: 'signedIn', signedIn: true, userId: user.id, email: user.email, name: changedUser ? undefined : session.name });
  // Supabase advises not to await other Supabase calls inside this callback.
  if (changedUser) {
    setTimeout(() => {
      loadProfile(user.id, user.email);
      userDataSync.load(user.id);
    }, 0);
  }
});

export const authRepository = {
  get: (): Session => session,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  async signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
    if (error) throw error;
  },
  async signUp(name: string, email: string, password: string) {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: { data: { name: name.trim() } },
    });
    if (error) throw error;
    // With email confirmation on, Supabase returns no session until the email is confirmed.
    if (!data.session) throw { code: 'email_not_confirmed' };
  },
  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },
};
