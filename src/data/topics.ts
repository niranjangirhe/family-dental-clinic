import type { SceneName } from '../three/scenes';
import { assumed, clinic } from '../config/clinic';

export type Topic = {
  slug: string; nav: string; title: string; description: string; h1: string;
  answer: string; // direct 1-2 sentence answer, the part search engines and AI tools quote
  /** The picture beside the title. Pages with a guide (see guides.ts) show key facts there instead. */
  scene?: SceneName; alt?: string;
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
      { q: 'When should I come sooner?', a: ['Do not wait for your next checkup if you have pain, swelling, bleeding gums, a loose or broken tooth, or a mouth sore that lasts more than two weeks.'] },
    ],
    related: ['teeth-cleaning', 'dental-fillings', 'family-dentistry'],
  },
  {
    slug: 'root-canal', nav: 'Root canal',
    title: 'Root canal treatment in Balewadi, Pune', h1: 'What is a root canal, and how is it done?',
    description: 'When a root canal is needed, what happens step by step, and what to expect afterwards. Root canal treatment in Balewadi, near Baner, Pune.',
    answer: 'A root canal removes infected or inflamed pulp from inside a tooth, then cleans and seals the space. It lets you keep a tooth that might otherwise have to come out.',
    sections: [
      { q: 'How do I know if I need one?', a: ['Common signs are a lasting ache after hot or cold, pain when you bite, a darkening tooth or a swelling on the gum. Some infected teeth do not hurt at all. An examination and an X-ray settle it.'] },
      { q: 'Does it hurt?', a: ['The tooth is numbed first, so most people feel pressure rather than pain. Tell us at any point if you feel something sharp. Some soreness for a few days afterwards is normal.'] },
      { q: 'How many visits does it take?', a: ['Often one to three, depending on the tooth and the infection. Back teeth have more canals and can take longer.'] },
      { q: 'Will I need a crown?', a: ['Back teeth usually do, because they take the most force when you chew. Your dentist will tell you before treatment starts.'] },
    ],
    related: ['dental-crowns', 'tooth-extraction', 'dental-fillings'],
  },
  {
    slug: 'dental-implants', nav: 'Implants',
    title: 'Dental implants in Balewadi, Pune', h1: 'Dental implants: a new root for a missing tooth',
    description: 'How dental implants work, who they suit and how long they take. Implant consultations in Balewadi, near Baner, Pune.',
    answer: 'A dental implant is a small metal post placed in the jawbone to act as a root. Once the bone has healed around it, it holds a crown that looks and works like a tooth.',
    sections: [
      { q: 'Am I suitable for an implant?', a: ['Many adults are. You need enough healthy bone and healthy gums. Smoking, uncontrolled diabetes and some medicines can affect healing, so we check these first.'] },
      { q: 'How long does it take?', a: ['Usually several months from start to finish. Most of that is waiting for bone to heal around the post, not time in the chair.'] },
      { q: 'Does it hurt?', a: ['The area is numbed while the post is placed. Soreness and some swelling for a few days afterwards are normal, and usually ease with simple pain relief.'] },
    ],
    related: ['tooth-extraction', 'dental-crowns', 'root-canal'],
  },
  {
    slug: 'tooth-extraction', nav: 'Extractions',
    title: 'Tooth extraction in Balewadi, Pune', h1: 'Tooth extraction: types, steps and healing',
    description: 'Simple, surgical and wisdom tooth extractions explained step by step in 3D, with aftercare and warning signs. Balewadi, near Baner, Pune.',
    answer: 'A tooth is removed when it is too damaged, loose or infected to save, or when a wisdom tooth keeps causing trouble. We look at ways to save it first.',
    sections: [
      { q: 'Does every tooth that hurts have to come out?', a: ['No. Many painful teeth can be saved with a filling, a root canal or a crown. We look at those first, and tell you what each option involves.'] },
      { q: 'Do all wisdom teeth need to be removed?', a: ['No. A wisdom tooth that is healthy, fully through and easy to clean can stay. Removal is considered when it is infected, decayed, or harming the tooth in front.'] },
      { q: 'Do I need to replace the tooth?', a: ['Wisdom teeth, no. For others, a gap can let nearby teeth drift. We can talk about an implant, a bridge or a denture.'] },
    ],
    related: ['dental-implants', 'root-canal', 'dental-crowns'],
  },
  {
    slug: 'dental-fillings', nav: 'Fillings',
    title: 'Tooth fillings in Balewadi, Pune', h1: 'Fillings: how a cavity is repaired',
    description: 'What a tooth filling is, how it is done step by step in 3D, and the types you can choose. Fillings in Balewadi, near Baner, Pune.',
    answer: 'A filling repairs a hole left by decay. The soft part is cleaned out and the space is filled, so the tooth is sealed and you can chew on it again.',
    sections: [
      { q: 'How do I know if I have a cavity?', a: ['You may notice a dark spot, food getting stuck, or a twinge with sweet or cold things. Small cavities often have no signs at all, which is why checkups help.'] },
      { q: 'Does it hurt?', a: ['A small filling may not need numbing. For a deeper one we numb the tooth first, so you should feel vibration rather than pain.'] },
      { q: 'How long does a filling last?', a: ['Often many years. It depends on its size, where it is, how you bite and how well you clean. We check your fillings at each checkup.'] },
      { q: 'What if I leave it?', a: ['Decay does not heal once there is a hole. It can reach the pulp, and then the tooth may need a root canal or have to come out.'] },
    ],
    related: ['dental-crowns', 'root-canal', 'teeth-cleaning'],
  },
  {
    slug: 'dental-crowns', nav: 'Crowns',
    title: 'Dental crowns in Balewadi, Pune', h1: 'Crowns: a strong cover for a weak tooth',
    description: 'When a tooth needs a crown, how it is made and fitted step by step in 3D, and which materials suit which teeth. Balewadi, near Baner, Pune.',
    answer: 'A crown, or cap, is a cover that fits over the whole visible part of a tooth. It protects a tooth that is cracked, heavily filled or has had a root canal.',
    sections: [
      { q: 'When do I need a crown instead of a filling?', a: ['When there is not enough healthy tooth left to hold a filling, or when the tooth is likely to crack. Back teeth after a root canal are the most common case.'] },
      { q: 'Will it look natural?', a: ['Tooth-coloured crowns are matched to the teeth beside them. Most people will not be able to tell.'] },
      { q: 'How long does a crown last?', a: ['Many last ten years or more. Good cleaning helps, because the tooth underneath can still decay at the edge of the crown.'] },
      { q: 'Is a crown the same as an implant?', a: ['No. A crown covers a tooth you still have. An implant replaces the root of a missing tooth, and then has a crown on top.'] },
    ],
    related: ['root-canal', 'dental-fillings', 'dental-implants'],
  },
  {
    slug: 'teeth-cleaning', nav: 'Cleaning',
    title: 'Teeth cleaning and scaling in Balewadi, Pune', h1: 'Teeth cleaning: what scaling really does',
    description: 'What happens in a professional teeth cleaning, shown step by step in 3D, and whether scaling weakens teeth. Balewadi, near Baner, Pune.',
    answer: 'A professional cleaning, also called scaling and polishing, removes the hard tartar that brushing leaves behind. It helps prevent bleeding gums and gum disease.',
    sections: [
      { q: 'Does scaling weaken or loosen teeth?', a: ['No. It removes hardened deposits, not enamel. If tartar was filling the gaps, your teeth can feel different for a while. The tartar was not holding them in place.'] },
      { q: 'Does it hurt?', a: ['Most people feel vibration, cold water and some scraping. If your gums are sore or your teeth are sensitive, tell us, and we can numb the area.'] },
      { q: 'Will it make my teeth whiter?', a: ['It removes surface stains from tea, coffee and tobacco, so teeth can look brighter. It does not change their natural colour. That needs whitening.'] },
      { q: 'How often should I have one?', a: ['For many people, about every six months. If you have gum disease, diabetes or build up tartar quickly, you may be asked to come more often.'] },
    ],
    related: ['dental-checkups', 'dental-fillings', 'family-dentistry'],
  },
  {
    slug: 'clear-aligners', nav: 'Aligners',
    title: 'Clear aligners in Balewadi, Pune', h1: 'Clear aligners: straighter teeth, step by step',
    description: 'How clear aligners move teeth, shown in 3D, how they compare with braces, and what wearing them is like. Balewadi, near Baner, Pune.',
    answer: 'Clear aligners are a series of thin, see-through trays that straighten teeth a little at a time. You take them out to eat and brush.',
    sections: [
      { q: 'Are aligners right for me?', a: ['They work well for many mild to moderate cases. Some bite problems and badly turned teeth do better with braces. Decay and gum disease need treating first.'] },
      { q: 'Do they hurt?', a: ['Expect pressure or a dull ache for a day or two with each new tray. It means the teeth are being moved.'] },
      { q: 'What are the small bumps on the teeth?', a: ['Some plans use attachments: small tooth-coloured dots that give the tray something to grip. They are polished off at the end.'] },
      { q: 'Can my teenager use them?', a: ['Often, yes, once most adult teeth are through. They only work when worn nearly all day, so it depends on the teenager as well as the teeth.'] },
    ],
    related: ['teeth-cleaning', 'dental-checkups', 'family-dentistry'],
  },
];
export const topic = (slug: string) => topics.find((t) => t.slug === slug)!;

/** `to` points to a detail page when there is one. */
export const treatments: { name: string; line: string; to?: string }[] = [
  { name: 'Checkups', line: 'A full look at teeth, gums and bite.', to: 'dental-checkups' },
  { name: 'Cleaning', line: 'Removes the tartar that brushing leaves behind.', to: 'teeth-cleaning' },
  { name: 'Fillings', line: 'Tooth-coloured repairs for small cavities.', to: 'dental-fillings' },
  { name: 'Root canal', line: 'Clears infection so you can keep the tooth.', to: 'root-canal' },
  { name: 'Implants', line: 'A fixed replacement for a missing tooth.', to: 'dental-implants' },
  { name: 'Crowns', line: 'A strong cap for a weak or broken tooth.', to: 'dental-crowns' },
  { name: 'Extractions', line: 'Careful removal when a tooth cannot be saved.', to: 'tooth-extraction' },
  { name: 'Kids dentistry', line: 'Gentle visits for small mouths.', to: 'kids-dentist' },
  { name: 'Whitening', line: 'Lifts stains under a dentist’s supervision.' },
  { name: 'Aligners', line: 'Clear trays that straighten teeth step by step.', to: 'clear-aligners' },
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
