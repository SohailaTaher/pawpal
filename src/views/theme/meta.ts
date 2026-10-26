import type { Ionicons } from '@expo/vector-icons';
import type {
  AppointmentType,
  CareCategory,
  Frequency,
  ProductCategory,
  Recurrence,
  ServiceCategory,
  Species,
} from '@/model/entities/types';
import { colors } from './tokens';

export type IconName = keyof typeof Ionicons.glyphMap;

export interface Accent {
  bg: string;
  fg: string;
}

export const accents = {
  grape: { bg: colors.lavenderLight, fg: colors.grapeDark },
  coral: { bg: colors.blushLight, fg: colors.coralDark },
  peach: { bg: colors.peachLight, fg: colors.peachDark },
  butter: { bg: colors.butterLight, fg: '#8A6D12' },
  sage: { bg: colors.sageLight, fg: colors.sageDark },
  cocoa: { bg: '#F3ECE6', fg: colors.cocoa },
  sky: { bg: colors.skyLight, fg: colors.skyDark },
  iris: { bg: colors.irisLight, fg: colors.irisDark },
} satisfies Record<string, Accent>;

export const careCategoryMeta: Record<CareCategory, { label: string; icon: IconName; accent: Accent }> = {
  feeding: { label: 'Feeding', icon: 'restaurant', accent: accents.peach },
  medication: { label: 'Medication', icon: 'medical', accent: accents.coral },
  vaccination: { label: 'Vaccination', icon: 'shield-checkmark', accent: accents.sky },
  vet: { label: 'Vet visit', icon: 'medkit', accent: accents.sage },
  grooming: { label: 'Grooming', icon: 'cut', accent: accents.sky },
  'flea-tick': { label: 'Flea & tick', icon: 'bug', accent: accents.sage },
  dental: { label: 'Dental', icon: 'happy', accent: accents.butter },
  exercise: { label: 'Walk & play', icon: 'walk', accent: accents.iris },
  general: { label: 'General', icon: 'sparkles', accent: accents.cocoa },
};

export const recurrenceLabel: Record<Recurrence, string> = {
  none: 'One-off',
  daily: 'Every day',
  weekly: 'Every week',
  monthly: 'Every month',
};

export const frequencyLabel: Record<Frequency, string> = {
  'once-daily': 'Once a day',
  'twice-daily': 'Twice a day',
  weekly: 'Weekly',
  monthly: 'Monthly',
};

export const appointmentTypeMeta: Record<AppointmentType, { label: string; icon: IconName }> = {
  'check-up': { label: 'Check-up', icon: 'heart' },
  vaccination: { label: 'Vaccination', icon: 'shield-checkmark' },
  grooming: { label: 'Grooming', icon: 'cut' },
  dental: { label: 'Dental', icon: 'happy' },
  'follow-up': { label: 'Follow-up', icon: 'refresh' },
  other: { label: 'Other', icon: 'ellipsis-horizontal' },
};

export const serviceCategoryMeta: Record<ServiceCategory, { label: string; short: string; icon: IconName; accent: Accent }> = {
  vet: { label: 'Veterinary clinics', short: 'Vets', icon: 'medkit', accent: accents.sage },
  emergency: { label: 'Emergency hospitals', short: 'Emergency', icon: 'pulse', accent: accents.coral },
  shop: { label: 'Pet shops', short: 'Shops', icon: 'storefront', accent: accents.peach },
  food: { label: 'Pet food stores', short: 'Food', icon: 'nutrition', accent: accents.butter },
  grooming: { label: 'Grooming salons', short: 'Grooming', icon: 'cut', accent: accents.sky },
  boarding: { label: 'Boarding & daycare', short: 'Daycare', icon: 'home', accent: accents.sage },
  training: { label: 'Training', short: 'Training', icon: 'school', accent: accents.iris },
  shelter: { label: 'Shelters & adoption', short: 'Adopt', icon: 'heart', accent: accents.sage },
};

export const productCategoryMeta: Record<ProductCategory, { label: string; icon: IconName; accent: Accent }> = {
  food: { label: 'Food', icon: 'nutrition', accent: accents.peach },
  treats: { label: 'Treats', icon: 'ice-cream', accent: accents.coral },
  toys: { label: 'Toys', icon: 'football', accent: accents.iris },
  beds: { label: 'Beds', icon: 'bed', accent: accents.butter },
  collars: { label: 'Collars & leashes', icon: 'link', accent: accents.sage },
  grooming: { label: 'Grooming', icon: 'brush', accent: accents.sky },
  feeding: { label: 'Bowls & feeding', icon: 'water', accent: accents.sky },
  hygiene: { label: 'Hygiene', icon: 'sparkles', accent: accents.sage },
};

export const speciesMeta: Record<Species, { label: string; plural: string }> = {
  dog: { label: 'Dog', plural: 'Dogs' },
  cat: { label: 'Cat', plural: 'Cats' },
  rabbit: { label: 'Rabbit', plural: 'Rabbits' },
  bird: { label: 'Bird', plural: 'Birds' },
  hamster: { label: 'Hamster', plural: 'Hamsters' },
};

export const furPalette = ['#E2A85F', '#9AA3B8', '#B98B6E', '#4A4044', '#F0A35E', '#E9E4E7', '#86C96A', '#D9D2B6'];

export type Status = 'overdue' | 'today' | 'due-soon' | 'upcoming' | 'done' | 'healthy' | 'active' | 'info';

export const statusMeta: Record<Status, { label: string; accent: Accent; icon: IconName }> = {
  overdue: { label: 'Overdue', accent: accents.coral, icon: 'alert-circle' },
  today: { label: 'Today', accent: accents.peach, icon: 'time' },
  'due-soon': { label: 'Due soon', accent: accents.butter, icon: 'hourglass' },
  upcoming: { label: 'Upcoming', accent: accents.sky, icon: 'calendar' },
  done: { label: 'Done', accent: accents.sage, icon: 'checkmark-circle' },
  healthy: { label: 'Up to date', accent: accents.sage, icon: 'checkmark-circle' },
  active: { label: 'Active', accent: accents.grape, icon: 'ellipse' },
  info: { label: '', accent: accents.cocoa, icon: 'information-circle' },
};
