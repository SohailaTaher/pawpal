import { parseSearchResponse, youtubeErrorMessage, type Video } from '@/model/entities/youtube';

const API_KEY = process.env.EXPO_PUBLIC_YOUTUBE_API_KEY;
const SEARCH_URL = 'https://www.googleapis.com/youtube/v3/search';
const TIMEOUT_MS = 10000;

/** Error carrying a user-facing message, thrown by the repository and shown by the view. */
export class VideoError extends Error {}

/** Small in-memory cache: each search costs 100 of the 10,000 daily quota units. */
const cache = new Map<string, Video[]>();

export const youtubeRepository = {
  async search(query: string, max = 5): Promise<Video[]> {
    const key = `${query}|${max}`;
    const hit = cache.get(key);
    if (hit) return hit;
    if (!API_KEY) throw new VideoError('Video suggestions are not set up yet.');

    const params = new URLSearchParams({
      part: 'snippet',
      type: 'video',
      maxResults: String(max),
      q: query,
      safeSearch: 'strict',
      relevanceLanguage: 'en',
      key: API_KEY,
    });

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    let res: Response;
    try {
      res = await fetch(`${SEARCH_URL}?${params.toString()}`, { signal: controller.signal });
    } catch {
      throw new VideoError(youtubeErrorMessage(undefined));
    } finally {
      clearTimeout(timer);
    }

    const json: unknown = await res.json().catch(() => null);
    if (!res.ok) {
      const reason = (json as { error?: { errors?: { reason?: string }[] } } | null)?.error?.errors?.[0]?.reason;
      throw new VideoError(youtubeErrorMessage(res.status, reason));
    }
    const videos = parseSearchResponse(json);
    cache.set(key, videos);
    return videos;
  },
};
