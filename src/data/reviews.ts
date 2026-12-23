// Five-star Google reviews, supplied by the site owner on 23 December 2026.
// `quote` keeps the reviewer's own words. "…" marks words left out in the middle; the page says that some are shortened.
export type Review = { by: string; when: string; about: string; photo?: string; quote: string };

export const reviews: Review[] = [
  { by: 'Priyank Singh', when: '3 months ago', about: 'Wisdom tooth', photo: 'priyank-singh', quote: 'Considering the experience from last time I had no doubt in my mind to take her expert help this time around as well. … Best part they even did a follow up call to check up on me. Remarkable service!' },
  { by: 'Rituja Bande', when: '5 months ago', about: 'Friendly visits', photo: 'rituja-bande', quote: 'Dr Nitika is very warm yet professional. She is a pleasure to visit (although we usually dread dental visits) - her cheerful personality and good conversational skills make the time spent less painful.' },
  { by: 'Bipin Sinha', when: '3 months ago', about: 'Family patients', photo: 'bipin-sinha', quote: 'My family and many residents of Sunshine Park Society regularly visit Family Dental Clinic. … The clinic staff also followed up after the treatment, which shows their commitment to patient care.' },
  { by: 'Vikram Annaiah', when: '2 months ago', about: 'Tooth extraction', photo: 'vikram-annaiah', quote: 'Dr. Nitika was extremely professional, reassuring and gentle throughout the procedure. She made sure I was comfortable and explained everything clearly, which made the experience stress-free.' },
  { by: 'Dr Shraddha Saglani', when: '10 months ago', about: 'Clear explanations', photo: 'shraddha-saglani', quote: 'Before doing any dental job she will always explain everything to a patient and will offer a long term solution rather than temporary fixing! Her entire team is proficient and cooperative.' },
  { by: 'Suprita Biswas', when: '5 years ago', about: 'Dental anxiety', quote: 'I have always been scared of dentists, but I am not anymore.' },
];
