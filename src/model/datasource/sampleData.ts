import { addDays, toISODate, toISODateTime } from '../entities/dates';
import type {
  Appointment,
  EssentialItem,
  LostFoundReport,
  Medication,
  Owner,
  Pet,
  Product,
  Reminder,
  Service,
  Vaccination,
  VetVisit,
  WeightEntry,
} from '../entities/types';

export interface Database {
  owner: Owner;
  pets: Pet[];
  weights: WeightEntry[];
  vaccinations: Vaccination[];
  visits: VetVisit[];
  medications: Medication[];
  reminders: Reminder[];
  appointments: Appointment[];
  services: Service[];
  products: Product[];
  essentials: EssentialItem[];
  reports: LostFoundReport[];
}

export function createSampleDatabase(now: Date = new Date()): Database {
  const day = (offset: number) => toISODate(addDays(now, offset));
  const at = (offset: number, h: number, m = 0) => {
    const d = addDays(now, offset);
    d.setHours(h, m, 0, 0);
    return toISODateTime(d);
  };
  const monthsAgo = (months: number, extraDays = 0) => {
    const d = new Date(now);
    d.setMonth(d.getMonth() - months);
    return toISODate(addDays(d, -extraDays));
  };

  const owner: Owner = {
    id: 'owner-1',
    name: 'Su & Mego',
    email: 'nour.sample@pawpal.app',
    phone: '+20 100 000 0001',
    city: 'Heliopolis, Cairo',
    preferences: {
      weightUnit: 'kg',
      reminderLeadMinutes: 30,
      dailySummary: true,
      showPhoneOnReports: true,
      shareApproxLocation: true,
    },
  };

  const pets: Pet[] = [
    {
      id: 'pet-milo',
      ownerId: owner.id,
      name: 'Temo',
      species: 'cat',
      breed: 'British Shorthair',
      sex: 'male',
      birthDate: monthsAgo(18),
      weightKg: 4.2,
      colour: 'Blue-grey with copper eyes',
      furHex: '#9AA3B8',
      microchip: '985 112 004 731 226',
      neutered: true,
      allergies: ['Chicken protein'],
      healthNotes: 'Sensitive stomach — switch food gradually over 7 days.',
      careInstructions: 'Half a pouch of salmon wet food at 8 AM and 6 PM. Brush twice a week.',
    },
    {
      id: 'pet-bella',
      ownerId: owner.id,
      name: 'Basbosa',
      species: 'dog',
      breed: 'Golden Retriever',
      sex: 'female',
      birthDate: monthsAgo(40),
      weightKg: 27.5,
      colour: 'Golden with a pale chest',
      furHex: '#E2A85F',
      microchip: '985 112 009 118 504',
      neutered: true,
      allergies: [],
      healthNotes: 'Mild hip stiffness after long walks — vet advised keeping weight steady.',
      careInstructions: 'Two walks a day (30 min). 2 cups of dry food morning and evening.',
    },
    {
      id: 'pet-coco',
      ownerId: owner.id,
      name: 'Lilo',
      species: 'rabbit',
      breed: 'Holland Lop',
      sex: 'female',
      birthDate: monthsAgo(9),
      weightKg: 1.6,
      colour: 'Chocolate with white socks',
      furHex: '#B98B6E',
      neutered: false,
      allergies: [],
      healthNotes: 'Teeth checked every 6 months.',
      careInstructions: 'Unlimited hay, a handful of leafy greens daily. No iceberg lettuce.',
    },
    {
      id: 'pet-kiwi',
      ownerId: owner.id,
      name: 'Semsem',
      species: 'cat',
      breed: 'Persian',
      sex: 'male',
      birthDate: monthsAgo(26),
      weightKg: 4.5,
      colour: 'Cream',
      furHex: '#F1E3CF',
      neutered: false,
      allergies: [],
      healthNotes: 'Long coat; check for matting and clean around the eyes.',
      careInstructions: 'Brush daily, fresh water always available, scoop the litter box every day.',
    },
  ];

  const weights: WeightEntry[] = [
    { id: 'w1', petId: 'pet-milo', date: monthsAgo(5), kg: 3.7 },
    { id: 'w2', petId: 'pet-milo', date: monthsAgo(4), kg: 3.8 },
    { id: 'w3', petId: 'pet-milo', date: monthsAgo(3), kg: 3.9 },
    { id: 'w4', petId: 'pet-milo', date: monthsAgo(2), kg: 4.0 },
    { id: 'w5', petId: 'pet-milo', date: monthsAgo(1), kg: 4.1 },
    { id: 'w6', petId: 'pet-milo', date: day(-3), kg: 4.2 },
    { id: 'w7', petId: 'pet-bella', date: monthsAgo(5), kg: 28.6 },
    { id: 'w8', petId: 'pet-bella', date: monthsAgo(3), kg: 28.1 },
    { id: 'w9', petId: 'pet-bella', date: monthsAgo(1), kg: 27.8 },
    { id: 'w10', petId: 'pet-bella', date: day(-6), kg: 27.5 },
    { id: 'w11', petId: 'pet-coco', date: monthsAgo(3), kg: 1.2 },
    { id: 'w12', petId: 'pet-coco', date: monthsAgo(1), kg: 1.5 },
    { id: 'w13', petId: 'pet-coco', date: day(-10), kg: 1.6 },
  ];

  const vaccinations: Vaccination[] = [
    { id: 'v1', petId: 'pet-milo', name: 'FVRCP', dateGiven: monthsAgo(11, 20), nextDue: day(9), clinic: 'Whisker & Wag Vet Clinic', notes: 'Annual booster.' },
    { id: 'v2', petId: 'pet-milo', name: 'Rabies', dateGiven: monthsAgo(12, 6), nextDue: day(-4), clinic: 'Whisker & Wag Vet Clinic', notes: '' },
    { id: 'v3', petId: 'pet-milo', name: 'Deworming', dateGiven: monthsAgo(2), nextDue: day(34), clinic: 'Whisker & Wag Vet Clinic', notes: 'Every 3 months.' },
    { id: 'v4', petId: 'pet-bella', name: 'DHPP', dateGiven: monthsAgo(7), nextDue: day(150), clinic: 'Nile Paws Animal Hospital', notes: '' },
    { id: 'v5', petId: 'pet-bella', name: 'Rabies', dateGiven: monthsAgo(7), nextDue: day(150), clinic: 'Nile Paws Animal Hospital', notes: '' },
    { id: 'v6', petId: 'pet-bella', name: 'Kennel Cough', dateGiven: monthsAgo(11, 25), nextDue: day(5), clinic: 'Nile Paws Animal Hospital', notes: 'Needed before boarding.' },
    { id: 'v7', petId: 'pet-coco', name: 'RHDV2', dateGiven: monthsAgo(6), nextDue: day(180), clinic: 'Whisker & Wag Vet Clinic', notes: '' },
    { id: 'v8', petId: 'pet-coco', name: 'Myxomatosis', dateGiven: monthsAgo(6), clinic: 'Whisker & Wag Vet Clinic', notes: 'Single dose recorded.' },
  ];

  const visits: VetVisit[] = [
    { id: 'vv1', petId: 'pet-milo', dateTime: at(-46, 11), clinic: 'Whisker & Wag Vet Clinic', reason: 'Vomiting after new food', notes: 'Vet suspected a food intolerance. Switched back to salmon recipe; recheck if it returns.', prescribed: 'Probiotic paste, 5 days', followUp: day(-30) },
    { id: 'vv2', petId: 'pet-milo', dateTime: at(-160, 17, 30), clinic: 'Whisker & Wag Vet Clinic', reason: 'Annual check-up', notes: 'Healthy. Teeth clean, weight on track.' },
    { id: 'vv3', petId: 'pet-bella', dateTime: at(-21, 10), clinic: 'Nile Paws Animal Hospital', reason: 'Limping after a long walk', notes: 'Mild strain, rest for a week. Keep walks short.', prescribed: 'Carprofen 75 mg', followUp: day(12) },
    { id: 'vv4', petId: 'pet-coco', dateTime: at(-75, 13), clinic: 'Whisker & Wag Vet Clinic', reason: 'Dental check', notes: 'Teeth length normal.' },
  ];

  const medications: Medication[] = [
    { id: 'm1', petId: 'pet-bella', name: 'Carprofen', dosage: '75 mg (1 tablet)', frequency: 'once-daily', startDate: day(-21), endDate: day(-14), instructions: 'Give with food.' },
    { id: 'm2', petId: 'pet-bella', name: 'Joint supplement', dosage: '1 chew', frequency: 'once-daily', startDate: day(-14), nextDose: at(0, 20), instructions: 'Evening meal.' },
    { id: 'm3', petId: 'pet-milo', name: 'Flea & tick spot-on', dosage: '1 pipette', frequency: 'monthly', startDate: monthsAgo(4), nextDose: at(2, 19), instructions: 'Apply at the base of the neck. No bath for 48 hours.' },
    { id: 'm4', petId: 'pet-milo', name: 'Probiotic paste', dosage: '2 ml', frequency: 'once-daily', startDate: day(-46), endDate: day(-41), instructions: 'Mixed into wet food.' },
  ];

  const reminders: Reminder[] = [
    { id: 'r1', petId: 'pet-milo', title: 'Morning meal', category: 'feeding', due: at(0, 8), recurrence: 'daily', notes: 'Half pouch salmon', completed: true, completedAt: at(0, 8, 5) },
    { id: 'r2', petId: 'pet-milo', title: 'Evening meal', category: 'feeding', due: at(0, 18), recurrence: 'daily', notes: 'Half pouch salmon', completed: false },
    { id: 'r3', petId: 'pet-bella', title: 'Evening walk', category: 'exercise', due: at(0, 19, 30), recurrence: 'daily', notes: '30 minutes, avoid stairs', completed: false },
    { id: 'r4', petId: 'pet-bella', title: 'Joint supplement', category: 'medication', due: at(0, 20), recurrence: 'daily', notes: 'With dinner', completed: false },
    { id: 'r5', petId: 'pet-milo', title: 'Rabies booster', category: 'vaccination', due: at(-4, 10), recurrence: 'none', notes: 'Book with Whisker & Wag', completed: false },
    { id: 'r6', petId: 'pet-coco', title: 'Nail trim', category: 'grooming', due: at(-1, 17), recurrence: 'monthly', notes: '', completed: false },
    { id: 'r7', petId: 'pet-milo', title: 'Flea & tick spot-on', category: 'flea-tick', due: at(2, 19), recurrence: 'monthly', notes: 'No bath for 48h after', completed: false },
    { id: 'r8', petId: 'pet-bella', title: 'Brush teeth', category: 'dental', due: at(3, 21), recurrence: 'weekly', notes: 'Poultry-flavour toothpaste', completed: false },
    { id: 'r9', petId: 'pet-kiwi', title: 'Clean litter box', category: 'general', due: at(1, 11), recurrence: 'weekly', notes: 'Full litter change', completed: false },
    { id: 'r10', petId: 'pet-coco', title: 'Refill hay', category: 'feeding', due: at(-1, 9), recurrence: 'daily', notes: '', completed: true, completedAt: at(-1, 9, 10) },
  ];

  const appointments: Appointment[] = [
    { id: 'a1', petId: 'pet-bella', type: 'follow-up', dateTime: at(12, 10, 30), clinicName: 'Nile Paws Animal Hospital', serviceId: 's2', notes: 'Recheck the left hind leg.', status: 'scheduled' },
    { id: 'a2', petId: 'pet-milo', type: 'vaccination', dateTime: at(3, 17), clinicName: 'Whisker & Wag Vet Clinic', serviceId: 's1', notes: 'Rabies booster (overdue).', status: 'scheduled' },
    { id: 'a3', petId: 'pet-coco', type: 'grooming', dateTime: at(8, 12), clinicName: 'Fluff & Fold Grooming Studio', serviceId: 's5', notes: 'Nail trim and brush.', status: 'scheduled' },
    { id: 'a4', petId: 'pet-milo', type: 'check-up', dateTime: at(-46, 11), clinicName: 'Whisker & Wag Vet Clinic', serviceId: 's1', notes: '', status: 'completed' },
  ];

  const services: Service[] = [
    { id: 's1', name: 'Whisker & Wag Vet Clinic', category: 'vet', area: 'Heliopolis', address: '12 Sample St., Heliopolis', hours: 'Sat–Thu · 10:00–22:00', phone: '+20 100 000 0101', offers: ['Check-ups', 'Vaccinations', 'Dental care', 'Microchipping'], about: 'Small-animal clinic for cats, dogs and rabbits.', sampleDistanceKm: 1.2, mapX: 0.32, mapY: 0.34 },
    { id: 's2', name: 'Nile Paws Animal Hospital', category: 'emergency', area: 'Nasr City', address: '48 Sample Rd., Nasr City', hours: 'Open 24 hours', phone: '+20 100 000 0102', offers: ['Emergency care', 'Surgery', 'X-ray', 'Inpatient care'], about: '24-hour hospital with an emergency team on site.', sampleDistanceKm: 3.8, mapX: 0.72, mapY: 0.28 },
    { id: 's3', name: 'Paw Pantry Pet Shop', category: 'shop', area: 'Heliopolis', address: '5 Demo Sq., Heliopolis', hours: 'Daily · 09:00–23:00', phone: '+20 100 000 0103', offers: ['Toys', 'Beds', 'Collars & leashes', 'Carriers'], about: 'Neighbourhood shop for everyday pet supplies.', sampleDistanceKm: 0.8, mapX: 0.22, mapY: 0.58 },
    { id: 's4', name: 'Kibble Corner', category: 'food', area: 'Sheraton', address: '22 Example Ave., Sheraton', hours: 'Daily · 10:00–22:00', phone: '+20 100 000 0104', offers: ['Dry food', 'Wet food', 'Prescription diets', 'Treats'], about: 'Specialist food store with grain-free and sensitive-stomach ranges.', sampleDistanceKm: 2.4, mapX: 0.55, mapY: 0.62 },
    { id: 's5', name: 'Fluff & Fold Grooming Studio', category: 'grooming', area: 'Korba', address: '9 Placeholder Ln., Korba', hours: 'Sat–Thu · 11:00–20:00', phone: '+20 100 000 0105', offers: ['Bath & brush', 'Nail trim', 'Full groom', 'De-shedding'], about: 'Appointment-only grooming for cats, dogs and rabbits.', sampleDistanceKm: 1.6, mapX: 0.42, mapY: 0.18 },
    { id: 's6', name: 'Happy Tails Daycare', category: 'boarding', area: 'New Cairo', address: '3 Mock Park, New Cairo', hours: 'Daily · 07:00–21:00', phone: '+20 100 000 0106', offers: ['Day care', 'Overnight boarding', 'Play groups'], about: 'Supervised day care and boarding. Vaccination records required.', sampleDistanceKm: 9.5, mapX: 0.86, mapY: 0.74 },
    { id: 's7', name: 'Good Boy Academy', category: 'training', area: 'Maadi', address: '17 Test St., Maadi', hours: 'Fri–Wed · 16:00–21:00', phone: '+20 100 000 0107', offers: ['Puppy classes', 'Obedience', 'Leash training'], about: 'Positive-reinforcement group and private classes.', sampleDistanceKm: 14.0, mapX: 0.12, mapY: 0.86 },
    { id: 's8', name: 'Second Chance Shelter', category: 'shelter', area: 'Obour', address: '1 Sample Farm Rd., Obour', hours: 'Visits Fri–Sat · 12:00–17:00', phone: '+20 100 000 0108', offers: ['Adoption', 'Fostering', 'Volunteering'], about: 'Rescue shelter rehoming cats and dogs.', sampleDistanceKm: 18.0, mapX: 0.9, mapY: 0.12 },
    { id: 's9', name: 'Cairo Cat Clinic', category: 'vet', area: 'Zamalek', address: '30 Demo Corniche, Zamalek', hours: 'Sun–Thu · 12:00–21:00', phone: '+20 100 000 0109', offers: ['Cat-only clinic', 'Vaccinations', 'Behaviour advice'], about: 'Quiet, cat-friendly clinic with a separate waiting area.', sampleDistanceKm: 11.0, mapX: 0.08, mapY: 0.4 },
    { id: 's10', name: 'Paws & Claws Veterinary Centre', category: 'vet', area: 'Nasr City', address: '7 Demo Rd., Nasr City', hours: 'Daily · 09:00–23:00', phone: '+20 100 000 0110', offers: ['Check-ups', 'Vaccinations', 'Lab tests', 'Ultrasound'], about: 'Family vet practice for dogs, cats and small pets.', sampleDistanceKm: 2.9, mapX: 0.62, mapY: 0.5 },
    { id: 's11', name: 'Little Hearts Pet Clinic', category: 'vet', area: 'Heliopolis', address: '19 Sample Ave., Heliopolis', hours: 'Sat–Thu · 11:00–21:00', phone: '+20 100 000 0111', offers: ['Rabbits & birds', 'Vaccinations', 'Nail & beak trims'], about: 'Clinic with a focus on rabbits, birds and other small pets.', sampleDistanceKm: 1.9, mapX: 0.24, mapY: 0.62 },
    { id: 's12', name: 'Cairo 24/7 Pet Emergency', category: 'emergency', area: 'Sheraton', address: '2 Example Sq., Sheraton', hours: 'Open 24 hours', phone: '+20 100 000 0112', offers: ['Emergency care', 'Intensive care', 'Poison control'], about: 'Round-the-clock emergency hospital with an on-call surgeon.', sampleDistanceKm: 4.6, mapX: 0.8, mapY: 0.82 },
    { id: 's13', name: 'New Cairo Vet Hospital', category: 'vet', area: 'New Cairo', address: '40 Placeholder St., New Cairo', hours: 'Daily · 10:00–22:00', phone: '+20 100 000 0113', offers: ['Surgery', 'Dental care', 'Microchipping', 'Boarding check'], about: 'Larger hospital with surgery and dental suites.', sampleDistanceKm: 8.7, mapX: 0.9, mapY: 0.32 },
  ];

  const products: Product[] = [
    { id: 'p1', name: 'Salmon Sensitive Wet Food (12-pack)', category: 'food', samplePriceEGP: 540, description: 'Single-protein recipe for sensitive tummies.', forSpecies: ['cat'] },
    { id: 'p2', name: 'Adult Large-Breed Kibble 12 kg', category: 'food', samplePriceEGP: 2350, description: 'Glucosamine for joints, medium kibble size.', forSpecies: ['dog'] },
    { id: 'p3', name: 'Freeze-dried Chicken Bites', category: 'treats', samplePriceEGP: 190, description: 'Single ingredient training treats.', forSpecies: ['dog', 'cat'] },
    { id: 'p4', name: 'Feather Wand Teaser', category: 'toys', samplePriceEGP: 120, description: 'Interactive play for indoor cats.', forSpecies: ['cat'] },
    { id: 'p5', name: 'Rope Tug Toy', category: 'toys', samplePriceEGP: 150, description: 'Cotton rope, gentle on teeth.', forSpecies: ['dog'] },
    { id: 'p6', name: 'Cloud Donut Bed (M)', category: 'beds', samplePriceEGP: 890, description: 'Raised rim for curling up, washable cover.', forSpecies: ['dog', 'cat'] },
    { id: 'p7', name: 'Reflective Harness & Leash', category: 'collars', samplePriceEGP: 460, description: 'Padded chest plate, night-time reflective strip.', forSpecies: ['dog'] },
    { id: 'p8', name: 'Soft Slicker Brush', category: 'grooming', samplePriceEGP: 210, description: 'Removes loose fur without scratching.', forSpecies: ['dog', 'cat', 'rabbit'] },
    { id: 'p9', name: 'Slow-feeder Bowl', category: 'feeding', samplePriceEGP: 240, description: 'Maze pattern slows fast eaters.', forSpecies: ['dog'] },
    { id: 'p10', name: 'Timothy Hay 1 kg', category: 'food', samplePriceEGP: 280, description: 'High-fibre hay for rabbits.', forSpecies: ['rabbit'] },
    { id: 'p11', name: 'Clumping Litter 10 L', category: 'hygiene', samplePriceEGP: 320, description: 'Low dust, unscented.', forSpecies: ['cat'] },
    { id: 'p12', name: 'Seed Mix & Cuttlebone', category: 'food', samplePriceEGP: 160, description: 'Daily seed blend for budgies.', forSpecies: ['bird'] },
  ];

  const essentials: EssentialItem[] = [
    { id: 'e1', label: 'Food & water bowls', hint: 'Stainless steel or ceramic', checked: true },
    { id: 'e2', label: 'Age-appropriate food', hint: 'Keep 1 week of spare food', checked: true },
    { id: 'e3', label: 'Collar with ID tag', hint: 'Phone number engraved', checked: true },
    { id: 'e4', label: 'Leash or harness', hint: 'For dogs and walk-trained cats', checked: false },
    { id: 'e5', label: 'Travel carrier', hint: 'Needed for vet trips', checked: true },
    { id: 'e6', label: 'Bed or blanket', hint: 'A quiet, draught-free spot', checked: false },
    { id: 'e7', label: 'Grooming brush', hint: 'Matched to coat type', checked: false },
    { id: 'e8', label: 'Litter box / waste bags', hint: 'Plus scoop and bags', checked: true },
    { id: 'e9', label: 'Toys for enrichment', hint: 'Rotate weekly', checked: false },
    { id: 'e10', label: 'Pet first-aid kit', hint: 'Gauze, saline, tick remover', checked: false },
  ];

  const reports: LostFoundReport[] = [
    { id: 'lf1', type: 'lost', petName: 'Simba', species: 'cat', breed: 'Orange tabby', colour: 'Golden orange with white chest and paws', furHex: '#F0A35E', lastSeenArea: 'Near Merryland Park, Heliopolis', seenDate: day(-1), description: 'Very friendly, wearing a blue collar with a bell. Indoor cat, probably scared and hiding.', contactName: 'Mariam', contactPhone: '+20 100 000 0201', reportedAt: at(-1, 21), resolved: false, isMine: false },
    { id: 'lf2', type: 'found', species: 'dog', breed: 'Poodle mix', colour: 'Black, curly coat, bone-shaped tag', furHex: '#2E2A2C', lastSeenArea: 'Abbas El-Akkad St., Nasr City', seenDate: day(-2), description: 'Young male dog, very calm, wearing a grey bandana and a bone-shaped tag. Being kept safe at home for now.', contactName: 'Omar', contactPhone: '+20 100 000 0202', reportedAt: at(-2, 15), resolved: false, isMine: false },
    { id: 'lf3', type: 'lost', petName: 'Luna', species: 'dog', breed: 'English Bulldog', colour: 'Tan and white, brown harness', furHex: '#C98B55', lastSeenArea: 'Road 9, Maadi', seenDate: day(-3), description: 'Microchipped. Slipped her harness during a walk. Friendly but nervous — please call us.', contactName: 'Youssef', contactPhone: '+20 100 000 0203', reportedAt: at(-3, 23), resolved: false, isMine: false },
  ];

  return { owner, pets, weights, vaccinations, visits, medications, reminders, appointments, services, products, essentials, reports };
}
