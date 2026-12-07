/**
 * Pure helpers for the YouTube Data API v3 (no fetch, no React) so they can be unit-tested.
 */
import type { Species } from './types';

export type Video = {
  id: string;
  title: string;
  channel: string;
  thumbnail: string;
  url: string;
};

/** Builds the search text, e.g. "golden retriever dog care tips". Falls back to species only. */
export function buildCareQuery(species: Species, breed?: string | null): string {
  const b = (breed ?? '').trim();
  const generic = !b || /^(mixed|unknown|other|n\/?a)$/i.test(b);
  return `${generic ? '' : `${b} `}${species} care tips`.toLowerCase();
}

/**
 * Search text for the Lost & Found tips. Practical words (flyers, shelters, microchip) were chosen
 * after testing: plain "how to find a lost pet" also returned "visualise your pet home" videos.
 */
export function buildLostPetQuery(type: 'lost' | 'found', species?: Species): string {
  const animal = species ?? 'pet';
  return type === 'found' ? `found a stray ${animal} what to do microchip vet` : `lost ${animal} search steps flyers shelters microchip`;
}

/** The API returns titles with HTML entities (&amp;, &#39; ...). */
export function decodeEntities(text: string): string {
  return text
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

type SearchItem = {
  id?: { videoId?: string };
  snippet?: { title?: string; channelTitle?: string; thumbnails?: Record<string, { url?: string }> };
};

/** Keeps only well-formed video results from a search.list response. */
export function parseSearchResponse(json: unknown): Video[] {
  const items = (json as { items?: SearchItem[] } | null)?.items;
  if (!Array.isArray(items)) return [];
  return items.flatMap((item) => {
    const id = item.id?.videoId;
    const s = item.snippet;
    if (!id || !s?.title) return [];
    const thumbs = s.thumbnails ?? {};
    const thumbnail = thumbs.medium?.url ?? thumbs.high?.url ?? thumbs.default?.url ?? `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
    return [{ id, title: decodeEntities(s.title), channel: decodeEntities(s.channelTitle ?? ''), thumbnail, url: `https://www.youtube.com/watch?v=${id}` }];
  });
}

/** Turns an HTTP status + API error reason into a message the user can act on. */
export function youtubeErrorMessage(status: number | undefined, reason?: string): string {
  if (status === undefined) return 'No internet connection. Check your connection and try again.';
  if (status === 403 && /quota/i.test(reason ?? '')) return 'Video suggestions have reached today’s limit. Please try again tomorrow.';
  if (status === 400 || status === 403) return 'Video suggestions are not available right now.';
  if (status === 429) return 'Too many requests. Please wait a moment and try again.';
  if (status >= 500) return 'YouTube is not responding right now. Please try again later.';
  return 'Could not load videos. Please try again.';
}
