import type { SceneName } from '../three/scenes';
import { assumed, clinic } from '../config/clinic';

export type Topic = {
  slug: string; nav: string; title: string; description: string; h1: string;
  answer: string; // direct 1-2 sentence answer, the part search engines and AI tools quote
  scene: SceneName; poster?: string; hold?: number; alt: string;
  sections: { q: string; a: string[] }[];
  related: string[];
};

// Medical wording is general information. The dentist should review it before launch.
export const topics: Topic[] = [
  {
    slug: 'family-dentistry', nav: 'Family dentistry', scene: 'family',
    title: 'Family dentist in Balewadi, Pune', h1: 'One dentist for the whole family',
    description: 'A family dentist in Balewadi, near Baner, Pune. Children, parents and grandparents, seen by the same dentist. Open seven days.',
    answer: `${clinic.name} is a family dental clinic in Balewadi, Pune, near Baner. ${clinic.doctor} sees children, adults and older patients in one place.`,
    alt: 'Four smiling teeth of different sizes, like a family',
    sections: [
      { q: 'Why see one family dentist?', a: ['Your dentist gets to know your history, your habits and your worries. Problems are easier to spot when the same person looks each time.', 'It is also simpler: one phone number, one file, one trip.'] },
      { q: 'Can we all come together?', a: ['Yes. Book back-to-back slots and tell us who is coming. Late afternoons and Sundays suit most school-going families, so book those early.'] },
      { q: 'What do different ages need?', a: ['Children need gentle checks, cleaning and help with brushing. Adults mostly need cleaning and early repair. Older patients often need care for gums, worn teeth and missing teeth.'] },
    ],
    related: ['kids-dentist', 'dental-checkups', 'dental-implants'],
  },
  {
    slug: 'kids-dentist', nav: 'Kids', scene: 'kids',
    title: 'Kids dentist in Balewadi, Pune', h1: 'A first visit they will want to repeat',
    description: 'Gentle dental visits for children in Balewadi, near Baner, Pune. When to come first, what happens, and how to prepare your child.',
    answer: `Bring your child for a first dental visit by their first birthday, or within six months of the first tooth. We see children from age ${assumed.kidsFromAge} at our Balewadi clinic.`,
    alt: 'A smiling tooth with a toothbrush and colourful sugar bugs',
    sections: [
      { q: 'What happens at the first visit?', a: ['Not much, on purpose. Your child sits in the chair, or on your lap, and we count their teeth together. We look for early decay and show you how to brush them.'] },
      { q: 'How do I prepare my child?', a: ['Keep it light. Say that someone will count their teeth. Skip words like "hurt" or "injection", even to say there will not be one.', 'Pick a time when they are usually rested and fed.'] },
      { q: 'Do milk teeth really matter?', a: ['Yes. They help your child eat and speak, and they hold space for adult teeth. Decay in a milk tooth can hurt and spread, so it is worth treating.'] },
      { q: 'How much toothpaste should they use?', a: ['A smear the size of a rice grain until age three, then a pea-sized amount. Use fluoride toothpaste, twice a day, and help them brush until they are about seven.'] },
    ],
    related: ['dental-checkups', 'family-dentistry'],
  },
  {
    slug: 'dental-checkups', nav: 'Checkups', scene: 'months',
    title: 'Dental checkup and cleaning in Balewadi and Baner', h1: 'Twice a year keeps trouble small',
    description: 'What a routine dental checkup and cleaning includes, how often to come, and how to book one in Balewadi, near Baner, Pune.',
    answer: 'Most people do well with a dental checkup about every six months. Your dentist may suggest a shorter or longer gap depending on your teeth and gums.',
    alt: 'A ring of twelve beads for the months, with a smiling tooth at every sixth month',
    sections: [
      { q: 'What happens in a checkup?', a: ['We look at your teeth, gums, tongue and bite, and ask what has changed. If something needs a closer look, we may suggest an X-ray. You leave knowing what is fine, what to watch and what to fix.'] },
      { q: 'Do I need a cleaning too?', a: ['Often, yes. Brushing cannot remove tartar once it hardens. A cleaning, also called scaling, takes it off and helps keep gums healthy.'] },
      { q: 'Does cleaning weaken teeth?', a: ['No. It removes hardened deposits, not enamel. Teeth can feel sensitive for a few days afterwards, and that usually settles.'] },
      { q: 'When should I come sooner?', a: ['Do not wait for your next checkup if you have pain, swelling, bleeding gums, a loose or broken tooth, or a mouth sore that lasts more than two weeks.'] },
    ],
    related: ['family-dentistry', 'root-canal', 'kids-dentist'],
  },
  {
    slug: 'root-canal', nav: 'Root canal', scene: 'tooth', poster: 'tooth-open', hold: 3,
    title: 'Root canal treatment in Balewadi, Pune', h1: 'Saving the tooth you already have',
    description: 'When a root canal is needed, what happens step by step, and what to expect afterwards. Root canal treatment in Balewadi, near Baner, Pune.',
    answer: 'A root canal removes infected or inflamed pulp from inside a tooth, then cleans and seals the space. It lets you keep a tooth that might otherwise have to come out.',
    alt: 'A tooth opened to show the red pulp and the canals running down each root',
    sections: [
      { q: 'How do I know if I need one?', a: ['Common signs are a lasting ache after hot or cold, pain when you bite, a darkening tooth or a swelling on the gum. Some infected teeth do not hurt at all. An examination and an X-ray settle it.'] },
      { q: 'Does it hurt?', a: ['The tooth is numbed first, so most people feel pressure rather than pain. Tell us at any point if you feel something sharp. Some soreness for a few days afterwards is normal.'] },
      { q: 'How many visits does it take?', a: ['Often one to three, depending on the tooth and the infection. Back teeth have more canals and can take longer.'] },
      { q: 'Will I need a crown?', a: ['Back teeth usually do, because they take the most force when you chew. Your dentist will tell you before treatment starts.'] },
    ],
    related: ['tooth-extraction', 'dental-implants', 'dental-checkups'],
  },
  {
    slug: 'dental-implants', nav: 'Implants', scene: 'implant',
    title: 'Dental implants in Balewadi, Pune', h1: 'A new root for a missing tooth',
    description: 'How dental implants work, who they suit and how long they take. Implant consultations in Balewadi, near Baner, Pune.',
    answer: 'A dental implant is a small metal post placed in the jawbone to act as a root. Once the bone has healed around it, it holds a crown that looks and works like a tooth.',
    alt: 'A dental implant: a metal screw, a connecting post and a white crown',
    sections: [
      { q: 'Am I suitable for an implant?', a: ['Many adults are. You need enough healthy bone and healthy gums. Smoking, uncontrolled diabetes and some medicines can affect healing, so we check these first.'] },
      { q: 'How long does it take?', a: ['Usually several months from start to finish. Most of that is waiting for bone to heal around the post, not time in the chair.'] },
      { q: 'What else could I choose?', a: ['A bridge or a removable denture can also replace a missing tooth. Each has trade-offs in cost, time and care. We go through them with you before you decide.'] },
      { q: 'How do I look after it?', a: ['Brush twice a day, clean between your teeth and keep your checkups. Implants do not decay, but the gum around them can still get infected.'] },
    ],
    related: ['tooth-extraction', 'root-canal', 'dental-checkups'],
  },
  {
    slug: 'tooth-extraction', nav: 'Extractions', scene: 'tooth', hold: 0,
    title: 'Tooth extraction in Balewadi, Pune', h1: 'When a tooth has to go',
    description: 'When a tooth needs to be removed, how to care for the area afterwards, and warning signs to watch for. Balewadi, near Baner, Pune.',
    answer: 'A tooth is removed when it is too damaged, loose or infected to save, or when a wisdom tooth keeps causing trouble. We look at ways to save it first.',
    alt: 'A healthy white molar with two roots',
    sections: [
      { q: 'What happens on the day?', a: ['We numb the area, then ease the tooth out. You may feel pushing, but should not feel sharp pain. Then you bite on gauze while a clot forms.'] },
      { q: 'What should I do afterwards?', a: ['For the first day, do not smoke, spit hard, or drink through a straw, because these can dislodge the clot. Eat soft, cool food and take medicines only as advised.'] },
      { q: 'When should I call?', a: ['Call us if bleeding does not slow with firm pressure, if pain gets worse after two or three days, or if you have fever or swelling. If you have trouble breathing or swallowing, go to a hospital emergency department straight away.'] },
      { q: 'Do I need to replace the tooth?', a: ['Wisdom teeth, no. For others, a gap can let nearby teeth drift. We can talk about an implant, a bridge or a denture.'] },
    ],
    related: ['dental-implants', 'root-canal'],
  },
];
export const topic = (slug: string) => topics.find((t) => t.slug === slug)!;

/** `to` points to a detail page when there is one. */
export const treatments: { name: string; line: string; wear: string; to?: string }[] = [
  { name: 'Checkups', wear: 'mirror', line: 'A full look at teeth, gums and bite.', to: 'dental-checkups' },
  { name: 'Cleaning', wear: 'foam', line: 'Removes the tartar that brushing leaves behind.', to: 'dental-checkups' },
  { name: 'Fillings', wear: 'hardhat', line: 'Tooth-coloured repairs for small cavities.' },
  { name: 'Root canal', wear: 'headphones', line: 'Clears infection so you can keep the tooth.', to: 'root-canal' },
  { name: 'Implants', wear: 'implant', line: 'A fixed replacement for a missing tooth.', to: 'dental-implants' },
  { name: 'Crowns', wear: 'crown', line: 'A strong cap for a weak or broken tooth.' },
  { name: 'Extractions', wear: 'suitcase', line: 'Careful removal when a tooth cannot be saved.', to: 'tooth-extraction' },
  { name: 'Kids dentistry', wear: 'propeller', line: 'Gentle visits for small mouths.', to: 'kids-dentist' },
  { name: 'Whitening', wear: 'shades', line: 'Lifts stains under a dentist’s supervision.' },
  { name: 'Aligners', wear: 'aligner', line: 'Clear trays that straighten teeth step by step.' },
].filter((t) => assumed.services.includes(t.name));

export const faqs: { q: string; a: string }[] = [
  { q: 'Where is the clinic?', a: `${clinic.address.street}, ${clinic.address.area}, ${clinic.address.city} ${clinic.address.postcode}. The entrance is wheelchair accessible.` },
  { q: 'Is the clinic open on Sunday?', a: 'Yes, for two short sessions: 11:30 am to 12:30 pm and 5:30 pm to 6:30 pm. Monday to Saturday we are open 9:30 am to 8:30 pm.' },
  { q: 'Do I need an appointment?', a: 'Please book before you visit. It lets us give each patient enough time.' },
  { q: 'Who is the dentist?', a: `${clinic.doctor}, who has ${clinic.experience} of experience.` },
  { q: 'Do you treat children?', a: `Yes, from age ${assumed.kidsFromAge}.` },
  { q: 'How often should I have a checkup?', a: 'Usually about every six months, or as your dentist advises.' },
  { q: 'What if I have a sudden toothache?', a: `Call ${clinic.phoneDisplay} during clinic hours and tell us what is wrong. For heavy bleeding, or swelling that affects breathing or swallowing, go to a hospital emergency department.` },
  { q: 'Which languages do you speak?', a: `${assumed.languages.slice(0, -1).join(', ')} and ${assumed.languages.at(-1)}.` },
  { q: 'How can I pay?', a: `By ${assumed.payment[0]}, ${assumed.payment.slice(1).join(' or ').toLowerCase()}.` },
];
