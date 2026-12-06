export type ID = string;
export type ISODate = string;
export type ISODateTime = string;

export type Species = 'dog' | 'cat' | 'rabbit' | 'bird' | 'hamster';
export type Sex = 'male' | 'female';
export type WeightUnit = 'kg' | 'lb';

export interface OwnerPreferences {
  weightUnit: WeightUnit;
  reminderLeadMinutes: number;
  dailySummary: boolean;
  showPhoneOnReports: boolean;
  shareApproxLocation: boolean;
}

export interface Owner {
  id: ID;
  name: string;
  email: string;
  phone: string;
  city: string;
  preferences: OwnerPreferences;
}

export interface Pet {
  id: ID;
  ownerId: ID;
  name: string;
  species: Species;
  breed: string;
  sex: Sex;
  birthDate: ISODate;
  weightKg: number;
  colour: string;
  furHex: string;
  microchip?: string;
  neutered: boolean;
  allergies: string[];
  healthNotes: string;
  careInstructions: string;
  /** Public URL of the pet's photo in Supabase Storage (set by the camera feature). */
  photoUrl?: string;
}

export interface WeightEntry {
  id: ID;
  petId: ID;
  date: ISODate;
  kg: number;
}

export interface Vaccination {
  id: ID;
  petId: ID;
  name: string;
  dateGiven: ISODate;
  nextDue?: ISODate;
  clinic: string;
  notes: string;
}

export interface VetVisit {
  id: ID;
  petId: ID;
  dateTime: ISODateTime;
  clinic: string;
  reason: string;
  notes: string;
  prescribed?: string;
  followUp?: ISODate;
}

export type Frequency = 'once-daily' | 'twice-daily' | 'weekly' | 'monthly';

export interface Medication {
  id: ID;
  petId: ID;
  name: string;
  dosage: string;
  frequency: Frequency;
  startDate: ISODate;
  endDate?: ISODate;
  nextDose?: ISODateTime;
  instructions: string;
}

export type CareCategory =
  | 'feeding'
  | 'medication'
  | 'vaccination'
  | 'vet'
  | 'grooming'
  | 'flea-tick'
  | 'dental'
  | 'exercise'
  | 'general';

export type Recurrence = 'none' | 'daily' | 'weekly' | 'monthly';

export interface Reminder {
  id: ID;
  petId: ID;
  title: string;
  category: CareCategory;
  due: ISODateTime;
  recurrence: Recurrence;
  notes: string;
  completed: boolean;
  completedAt?: ISODateTime;
}

export type AppointmentType = 'check-up' | 'vaccination' | 'grooming' | 'dental' | 'follow-up' | 'other';
export type AppointmentStatus = 'scheduled' | 'completed' | 'cancelled';

export interface Appointment {
  id: ID;
  petId: ID;
  type: AppointmentType;
  dateTime: ISODateTime;
  clinicName: string;
  serviceId?: ID;
  notes: string;
  status: AppointmentStatus;
}

export type ServiceCategory =
  | 'vet'
  | 'emergency'
  | 'shop'
  | 'food'
  | 'grooming'
  | 'boarding'
  | 'training'
  | 'shelter';

export interface Service {
  id: ID;
  name: string;
  category: ServiceCategory;
  area: string;
  address: string;
  hours: string;
  phone: string;
  offers: string[];
  about: string;
  sampleDistanceKm: number;
  mapX: number;
  mapY: number;
}

export type ProductCategory = 'food' | 'treats' | 'toys' | 'beds' | 'collars' | 'grooming' | 'feeding' | 'hygiene';

export interface Product {
  id: ID;
  name: string;
  category: ProductCategory;
  samplePriceEGP: number;
  description: string;
  forSpecies: Species[];
}

export interface EssentialItem {
  id: ID;
  label: string;
  hint: string;
  checked: boolean;
}

export type ReportType = 'lost' | 'found';

export interface LostFoundReport {
  id: ID;
  type: ReportType;
  petName?: string;
  species: Species;
  breed?: string;
  colour: string;
  furHex: string;
  lastSeenArea: string;
  /** Where the pet was last seen, if the reporter shared their location. */
  lat?: number;
  lng?: number;
  seenDate: ISODate;
  description: string;
  contactName: string;
  contactPhone: string;
  photoUrl?: string;
  reportedAt: ISODateTime;
  resolved: boolean;
  isMine: boolean;
}
