/**
 * Turns errors from Supabase (or the network) into short messages a user can act on.
 * Pure function: no React, no Supabase import, so it can be unit-tested on its own.
 */
type ErrorLike = { message?: unknown; code?: unknown; status?: unknown; name?: unknown };

const BY_CODE: Record<string, string> = {
  invalid_credentials: 'Wrong email or password.',
  user_already_exists: 'An account with this email already exists. Sign in instead.',
  email_exists: 'An account with this email already exists. Sign in instead.',
  weak_password: 'This password is too weak. Use at least 8 characters with letters and numbers.',
  email_address_invalid: 'Enter a valid email address.',
  over_request_rate_limit: 'Too many attempts. Please wait a minute and try again.',
  over_email_send_rate_limit: 'Too many attempts. Please wait a minute and try again.',
  email_not_confirmed: 'Please confirm your email address before signing in.',
  not_signed_in: 'Your session has ended. Please sign in again.',
  // PostgreSQL / PostgREST codes
  '23514': 'Some values are not allowed. Please check the form and try again.',
  '23505': 'This record already exists.',
  '23503': 'This item no longer exists. Pull to refresh and try again.',
  '42501': 'You do not have permission to change this record.',
  PGRST116: 'This record could not be found. It may have been deleted.',
  PGRST301: 'Your session has ended. Please sign in again.',
};

export function friendlyError(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (!error) return fallback;
  const e = (typeof error === 'object' ? error : { message: String(error) }) as ErrorLike;
  const code = typeof e.code === 'string' ? e.code : '';
  const message = typeof e.message === 'string' ? e.message : '';
  const status = typeof e.status === 'number' ? e.status : undefined;

  if (BY_CODE[code]) return BY_CODE[code];
  if (/invalid login credentials/i.test(message)) return BY_CODE.invalid_credentials;
  if (/already registered|already exists/i.test(message)) return BY_CODE.user_already_exists;
  if (status === 429) return BY_CODE.over_request_rate_limit;
  if (e.name === 'AuthRetryableFetchError' || /network request failed|failed to fetch|network/i.test(message)) {
    return 'No internet connection. Check your connection and try again.';
  }
  if (status !== undefined && status >= 500) return 'The server is not responding right now. Please try again later.';
  return fallback;
}
