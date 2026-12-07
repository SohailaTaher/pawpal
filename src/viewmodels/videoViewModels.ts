import { useCallback, useEffect, useState } from 'react';
import { Linking } from 'react-native';
import type { ReportType, Species } from '@/model/entities/types';
import { buildCareQuery, buildLostPetQuery, type Video } from '@/model/entities/youtube';
import { VideoError, youtubeRepository } from '@/model/repositories/youtubeRepository';

type Result = { key: string; videos: Video[]; error?: string };

/** Loads YouTube care videos for a pet's species and breed (Pet Profile). */
export const useCareVideosViewModel = (species: Species | undefined, breed: string | undefined) =>
  useVideoSearchViewModel(species ? buildCareQuery(species, breed) : '');

/** Loads tips for finding a lost pet, or for helping a found one (Lost & Found). */
export const useLostPetTipsViewModel = (type: ReportType, species?: Species) => useVideoSearchViewModel(buildLostPetQuery(type, species));

export type VideoSearchViewModel = ReturnType<typeof useVideoSearchViewModel>;

/** Searches YouTube for a query, with loading, error and retry states. */
export function useVideoSearchViewModel(query: string) {
  const [result, setResult] = useState<Result | undefined>();
  const [attempt, setAttempt] = useState(0);
  const key = `${query}#${attempt}`;

  useEffect(() => {
    if (!query) return;
    let active = true;
    youtubeRepository
      .search(query)
      .then((videos) => active && setResult({ key, videos }))
      .catch((e: unknown) => {
        if (!active) return;
        const message = e instanceof VideoError ? e.message : 'Could not load videos. Please try again.';
        setResult({ key, videos: [], error: message });
      });
    return () => {
      active = false;
    };
  }, [query, key]);

  // Loading is derived: a result for an older query/attempt is not shown.
  const current = result?.key === key ? result : undefined;
  const status: 'loading' | 'ready' | 'error' = !current ? 'loading' : current.error ? 'error' : 'ready';

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  /** Opens the video in the YouTube app if installed, otherwise the browser. Returns an error message on failure. */
  const open = useCallback(async (video: Video): Promise<string | undefined> => {
    try {
      await Linking.openURL(video.url);
      return undefined;
    } catch {
      return 'Could not open the video on this device.';
    }
  }, []);

  return { status, videos: current?.videos ?? [], error: current?.error, query, retry, open };
}
