// Read on Google Maps on 23 December 2026 (68 of 350 reviews).
// `story` is our own short summary of one review, not the reviewer's words, and the page says so.
// To show a review in full, paste its text into `quote` and its author into `by`.
export type Review = { topic: string; story: string; quote?: string; by?: string };

export const featured = { quote: 'I have always been scared of dentists, but I am not anymore.', by: 'Suprita Biswas' };

export const reviews: Review[] = [
  { topic: 'A nervous child', story: 'A tantrum in the chair, and nobody hurried. The dentist calmed the child first, then treated the tooth.' },
  { topic: 'A tooth worth saving', story: 'Other dentists had suggested pulling it after a failed root canal. Here it was treated again, and it stayed.' },
  { topic: 'A call afterwards', story: 'Wisdom tooth out, home to rest, and then the clinic rang to ask how things were going.' },
  { topic: 'Ten years a patient', story: 'Still coming back after a decade, because the advice is honest and nothing is oversold.' },
  { topic: 'No surprise bills', story: 'The plan and its exact cost come first. Treatment starts only after that.' },
  { topic: 'The whole household', story: 'One family brings everybody here, from root canals to a grandparent’s dentures.' },
];
