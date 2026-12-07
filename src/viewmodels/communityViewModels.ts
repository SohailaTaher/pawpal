import { useMemo, useState } from 'react';
import { Linking } from 'react-native';
import { approximate, distanceKm, formatDistance, isValidCoords, mapsUrl, type Coords } from '@/model/entities/location';
import { LocationError, locationService } from '@/model/services/locationService';
import { friendlyError } from '@/model/entities/errors';
import { validatePhoto, type PickedPhoto } from '@/model/entities/photos';
import { imagePicker, PhotoPickError, type PhotoSource } from '@/model/services/imagePicker';
import { isValidISODate, toISODate } from '@/model/entities/dates';
import type { LostFoundReport, ReportType, Species } from '@/model/entities/types';
import { communityRepository, type ReportInput } from '@/model/repositories/communityRepository';
import { attempt, first, rules, useDatabase, useForm, useServerAction, type Errors } from './shared';

export function useLostFoundViewModel() {
  const db = useDatabase();
  const [filter, setFilter] = useState<ReportType | 'all'>('all');
  const [species, setSpecies] = useState<Species | 'all'>('all');
  const [query, setQuery] = useState('');
  const [showResolved, setShowResolved] = useState(false);
  const [expandedId, setExpandedId] = useState<string | undefined>();
  const location = useCurrentLocation();
  const [nearMe, setNearMe] = useState(false);
  return useMemo(() => {
    const here = nearMe ? location.coords : undefined;
    const distanceOf = (r: LostFoundReport) => (here && isValidCoords(r) ? distanceKm(here, { lat: r.lat!, lng: r.lng! }) : undefined);
    const q = query.trim().toLowerCase();
    const all = communityRepository.reports();
    const reports = all
      .filter((r) => filter === 'all' || r.type === filter)
      .filter((r) => species === 'all' || r.species === species)
      .filter((r) => showResolved || !r.resolved)
      .filter((r) => !q || `${r.petName ?? ''} ${r.breed ?? ''} ${r.colour} ${r.lastSeenArea} ${r.description}`.toLowerCase().includes(q))
      .map((r) => ({ ...r, km: distanceOf(r) }));
    // Nearest first; reports without a saved location go to the end.
    if (here) reports.sort((a, b) => (a.km ?? Infinity) - (b.km ?? Infinity));
    return {
      reports: reports.map(({ km, ...r }) => ({ ...r, distance: km === undefined ? undefined : formatDistance(km) })),
      nearMe,
      locating: location.locating,
      locationError: nearMe ? location.error : undefined,
      /** Sorts reports by distance from the user's current location. */
      toggleNearMe: async () => {
        if (nearMe) return setNearMe(false);
        setNearMe(true);
        if (!location.coords) await location.locate();
      },
      openSettings: () => Linking.openSettings(),
      counts: { lost: all.filter((r) => r.type === 'lost' && !r.resolved).length, found: all.filter((r) => r.type === 'found' && !r.resolved).length },
      filter,
      setFilter,
      species,
      setSpecies,
      query,
      setQuery,
      showResolved,
      setShowResolved,
      expandedId,
      toggle: (id: string) => setExpandedId((cur) => (cur === id ? undefined : id)),
    };
  }, [db, filter, species, query, showResolved, expandedId, nearMe, location.coords, location.locating, location.error]); // eslint-disable-line react-hooks/exhaustive-deps
}

export function useReportDetailsViewModel(id: string) {
  const db = useDatabase();
  return useMemo(() => {
    const report = communityRepository.report(id);
    if (!report) return { report: undefined } as const;
    const matches = communityRepository
      .reports()
      .filter((r) => r.id !== report.id && !r.resolved && r.type !== report.type && r.species === report.species)
      .slice(0, 3);
    return {
      report,
      matches,
      showPhone: !report.isMine || db.owner.preferences.showPhoneOnReports,
      hasLocation: isValidCoords(report),
      /** Opens where the pet was seen in Google Maps. Returns an error message on failure. */
      openInMaps: async (): Promise<string | undefined> => {
        if (!isValidCoords(report)) return 'This report has no map location.';
        try {
          await Linking.openURL(mapsUrl({ lat: report.lat!, lng: report.lng! }));
          return undefined;
        } catch {
          return 'Could not open Maps on this device.';
        }
      },
      /** Each returns an error message, or undefined when it worked. */
      setResolved: (resolved: boolean) => attempt(() => communityRepository.setResolved(report.id, resolved), 'Could not update this report. Please try again.'),
      remove: () => attempt(() => communityRepository.remove(report.id), 'Could not delete this report. Please try again.'),
    };
  }, [db, id]);
}

export interface ReportFormValues {
  type: ReportType;
  petName: string;
  species: Species;
  breed: string;
  colour: string;
  furHex: string;
  lastSeenArea: string;
  seenDate: string;
  description: string;
  contactName: string;
  contactPhone: string;
}

export function validateReport(v: ReportFormValues, today: string): Errors<ReportFormValues> {
  return {
    petName: first(
      v.type === 'lost' ? rules.required(v.petName, 'Pet name') : undefined,
      rules.maxLength(v.petName, 20, 'Pet name'),
    ),
    breed: rules.maxLength(v.breed, 40, 'Breed'),
    colour: first(rules.required(v.colour, 'Colour'), rules.maxLength(v.colour, 60, 'Colour')),
    lastSeenArea: first(rules.required(v.lastSeenArea, 'Place'), rules.maxLength(v.lastSeenArea, 80, 'Place')),
    seenDate: !isValidISODate(v.seenDate) ? 'Choose a date.' : v.seenDate > today ? 'The date cannot be in the future.' : undefined,
    description: first(rules.minLength(v.description, 10, 'Description'), rules.maxLength(v.description, 300, 'Description')),
    contactName: first(rules.required(v.contactName, 'Contact name'), rules.maxLength(v.contactName, 40, 'Contact name')),
    contactPhone: rules.phone(v.contactPhone),
  };
}

export function usePostReportViewModel() {
  const db = useDatabase();
  const today = toISODate(new Date());
  const form = useForm<ReportFormValues>(
    {
      type: 'lost',
      petName: '',
      species: 'dog',
      breed: '',
      colour: '',
      furHex: '#E2A85F',
      lastSeenArea: '',
      seenDate: today,
      description: '',
      contactName: db.owner.name,
      contactPhone: db.owner.phone,
    },
    (v) => validateReport(v, today),
  );

  const server = useServerAction();
  const location = useCurrentLocation();
  const shareLocation = db.owner.preferences.shareApproxLocation;

  /** Fills the Place field from the phone's location and keeps the coordinates for the map. */
  const useMyLocation = async () => {
    const place = await location.locate();
    if (place?.area) form.set('lastSeenArea', place.area);
  };

  const [photo, setPhoto] = useState<PickedPhoto>();
  const [photoMessage, setPhotoMessage] = useState<{ text: string; openSettings: boolean }>();
  const pickPhoto = async (source: PhotoSource) => {
    setPhotoMessage(undefined);
    try {
      const picked = await imagePicker.pick(source);
      if (!picked) return; // cancelled
      const problem = validatePhoto(picked);
      if (problem) setPhotoMessage({ text: problem, openSettings: false });
      else setPhoto(picked);
    } catch (e) {
      setPhotoMessage(e instanceof PhotoPickError ? { text: e.message, openSettings: e.needsSettings } : { text: 'Could not get a photo. Please try again.', openSettings: false });
    }
  };

  /** Validates, posts to Supabase, then uploads the photo. Returns undefined if invalid or the post failed. */
  const post = async (): Promise<{ report: LostFoundReport; photoError?: string } | undefined> => {
    let input: ReportInput | undefined;
    form.submit((v) => {
      input = {
        type: v.type,
        petName: v.petName.trim() || undefined,
        species: v.species,
        breed: v.breed.trim() || undefined,
        colour: v.colour.trim(),
        furHex: v.furHex,
        lastSeenArea: v.lastSeenArea.trim(),
        seenDate: v.seenDate,
        description: v.description.trim(),
        contactName: v.contactName.trim(),
        contactPhone: v.contactPhone.trim(),
        // Only approximate coordinates are published, and only if the user allows sharing location.
        ...(shareLocation && location.coords ? approximate(location.coords) : {}),
      };
    });
    if (!input) return undefined;
    const newReport = input;
    const report = await server.run(() => communityRepository.create(newReport));
    if (!report) return undefined;
    if (!photo) return { report };
    // The report is already posted; a failed photo upload is reported but does not undo it.
    try {
      return { report: await communityRepository.uploadPhoto(report.id, photo) };
    } catch (e) {
      return { report, photoError: friendlyError(e, 'The report was posted, but the photo could not be uploaded.') };
    }
  };

  return {
    ...form,
    today,
    post,
    busy: server.busy,
    serverError: server.serverError,
    useMyLocation,
    photoUri: photo?.uri,
    photoMessage,
    takePhoto: () => pickPhoto('camera'),
    choosePhoto: () => pickPhoto('library'),
    removePhoto: () => setPhoto(undefined),
    locating: location.locating,
    locationError: location.error,
    hasCoords: !!location.coords,
    shareLocation,
    clearLocation: location.clear,
    openSettings: () => Linking.openSettings(),
  };
}

/** Reads the phone's location on request, with loading and error states. */
function useCurrentLocation() {
  const [coords, setCoords] = useState<Coords>();
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<{ text: string; openSettings: boolean }>();

  const locate = async () => {
    if (locating) return undefined;
    setLocating(true);
    setError(undefined);
    try {
      const place = await locationService.currentPlace();
      setCoords(place.coords);
      return place;
    } catch (e) {
      setError(e instanceof LocationError ? { text: e.message, openSettings: e.needsSettings } : { text: 'Could not find your location. Please try again.', openSettings: false });
      return undefined;
    } finally {
      setLocating(false);
    }
  };

  return { coords, locating, error, locate, clear: () => setCoords(undefined) };
}
