// The single source for clinic facts. Pages and search-engine schema both read from here.

export type Booking =
  | { mode: 'demo' } // sample booking screen at /book, for showing the client
  | { mode: 'link'; url: string } // the clinic's booking software
  | { mode: 'embed'; url: string } // booking widget shown at /book
  | { mode: 'whatsapp' }
  | { mode: 'phone' };

/** Change this one line to connect real booking software. */
export const booking = { mode: 'demo' } as Booking;

/** While true: pages are noindexed and the footer says that some details are assumed. */
export const isDemo = true;

/** Where the site is published. Replace with the clinic's domain when there is one. */
export const siteUrl = 'https://niranjangirhe.github.io/family-dental-clinic';

// From the Google Maps listing, read 23 December 2026.
export const clinic = {
  name: 'The Family Dental Clinic and Implant Center',
  shortName: 'The Family Dental Clinic',
  doctor: 'Dr Nitika Gulati Kharbanda',
  experience: '15+ years',
  phone: '+917620061292',
  phoneDisplay: '076200 61292',
  address: {
    street: 'E202, 2nd floor, Palladion Square, Baner - Balewadi Rd',
    area: 'Balewadi',
    city: 'Pune',
    region: 'Maharashtra',
    postcode: '411045',
  },
  geo: { lat: 18.5718611, lng: 73.7811669 },
  hours: [
    { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], open: '09:30', close: '20:30' },
    { days: ['Sunday'], open: '11:30', close: '12:30' },
    { days: ['Sunday'], open: '17:30', close: '18:30' },
  ],
  rating: { value: 4.9, count: 350, asOf: '23 December 2026' },
  mapsUrl: `https://www.google.com/maps?cid=${BigInt('0x34007a0fe91ec2c8')}`,
};

/** Shown on the doctor's page only once filled in. Ask the clinic: none of this is on the listing. */
export const doctorProfile = {
  photo: '', // a file in public/, for example 'dr-nitika.jpg'
  qualifications: [] as string[], // for example 'BDS, college, year'
  registration: '', // Dental Council registration number
};

// ASSUMED for the demo. Not on the listing: confirm each with the clinic before launch.
export const assumed = {
  services: ['Checkups', 'Cleaning', 'Fillings', 'Root canal', 'Implants', 'Crowns', 'Extractions', 'Kids dentistry', 'Whitening', 'Aligners'],
  kidsFromAge: 1,
  languages: ['English', 'Hindi', 'Marathi'],
  payment: ['UPI', 'Cards', 'Cash'],
};
