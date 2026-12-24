import type { SceneName } from '../three/scenes';

/** The illustrated part of a treatment page: how it is done, the different types, and looking after it. */
export type Show = { heading: string; intro?: string; scene: SceneName; poster: string; alt: string; wide?: boolean; steps: [string, string][] };
export type Guide = {
  /** Shown beside the title. */
  glance: [string, string][];
  how: Show;
  /** A second model, for types or parts. */
  more?: Show & { eyebrow: string };
  kinds?: { heading: string; intro?: string; items: [string, string][] };
  table?: { heading: string; columns: string[]; rows: string[][] };
  after?: { heading: string; dos: string[]; donts: string[]; call: string };
};

// Medical wording is general information. The dentist should review it before launch.
export const guides: Record<string, Guide> = {
  'root-canal': {
    glance: [['What it treats', 'Infected or inflamed pulp'], ['Visits', 'Often 1 to 3'], ['During treatment', 'The tooth is numbed'], ['Afterwards', 'Usually a crown on back teeth']],
    how: {
      heading: 'How a root canal is done', intro: 'This tooth is cut in half so you can see inside. Pick a step to watch it happen.',
      scene: 'rootcanal', poster: 'rootcanal', alt: 'A tooth cut in half, showing filled root canals',
      steps: [
        ['Infection reaches the pulp', 'Deep decay or a crack lets bacteria in. The pulp swells, and infection can collect at the root tips.'],
        ['The tooth is numbed and opened', 'Once the area is numb, a small opening is made in the top to reach the pulp.'],
        ['The canals are cleaned', 'The pulp is removed. Fine files and rinses clean and shape each canal, right down the root.'],
        ['The canals are sealed', 'A rubber-like material called gutta-percha fills the space, so bacteria cannot get back in.'],
        ['The tooth is covered', 'A filling closes the opening. Back teeth usually get a crown as well, to stop them cracking.'],
      ],
    },
    kinds: {
      heading: 'Types of root canal treatment', intro: 'The aim is the same each time: remove the infection and keep the tooth.',
      items: [
        ['First root canal', 'The usual treatment, on a tooth that has not had one before.'],
        ['Retreatment', 'If an old root canal gets infected again, the filling is taken out and the canals are cleaned once more.'],
        ['Pulpotomy', 'Only the top part of the pulp is removed. It is often used for children’s milk teeth.'],
        ['Root-end surgery', 'A small operation at the tip of the root, for when treatment through the tooth is not enough.'],
      ],
    },
    after: {
      heading: 'Looking after it', dos: ['Chew on the other side until the final filling or crown is on', 'Brush and clean between your teeth as normal', 'Come back for the crown if one is planned'],
      donts: ['Do not bite hard food on a temporary filling', 'Do not stop prescribed medicine early without asking'],
      call: 'Call us if you have swelling, fever, or pain that gets worse instead of better.',
    },
  },
  'dental-implants': {
    glance: [['What it replaces', 'A missing tooth, root included'], ['Total time', 'Usually several months'], ['During treatment', 'The area is numbed'], ['Removable?', 'No, it stays fixed']],
    how: {
      heading: 'How an implant is done', intro: 'A slice through the jaw shows what happens under the gum.',
      scene: 'implantSteps', poster: 'implant-steps', alt: 'A slice through the jaw with an implant between two natural teeth',
      steps: [
        ['The gap is checked', 'X-rays or a scan show how much bone there is and where nerves run. Some people need extra bone first.'],
        ['The post goes in', 'With the area numb, a small titanium post is placed in the jawbone, where the root used to be.'],
        ['The bone heals around it', 'Over the next few months the bone grows tight against the post and holds it firmly.'],
        ['A connector is fitted', 'A small piece called an abutment is fixed to the post. It will hold the new tooth.'],
        ['The crown goes on', 'A crown matched to your other teeth is fixed on top. Now you can bite on it.'],
      ],
    },
    more: {
      eyebrow: 'Up close', heading: 'The three parts of an implant', scene: 'implant', poster: 'implant', alt: 'A dental implant: a metal screw, a connecting post and a white crown',
      steps: [
        ['The crown', 'The part you see. It is shaped and coloured to match the teeth beside it.'],
        ['The abutment', 'The connector between the crown and the post, hidden just under the crown.'],
        ['The post', 'The titanium screw in the bone. Its threads give the bone something to grip.'],
      ],
    },
    kinds: {
      heading: 'Types of implant treatment',
      items: [
        ['Single tooth', 'One post and one crown. The teeth on either side are left alone.'],
        ['Implant bridge', 'Two or more posts hold a row of teeth, so each missing tooth does not need its own.'],
        ['Implant-held denture', 'A few posts keep a full denture steady. Some clip on and off, others stay fixed.'],
      ],
    },
    table: {
      heading: 'Implant, bridge or denture?', columns: ['Implant', 'Bridge', 'Denture'],
      rows: [
        ['How it is held', 'By a post in the bone', 'By the teeth next to the gap', 'By the gum, sometimes with clasps'],
        ['Other teeth', 'Left alone', 'Neighbours are trimmed', 'Usually left alone'],
        ['Surgery', 'Yes, a small operation', 'No', 'No'],
        ['Time', 'Several months', 'A few weeks', 'A few weeks'],
        ['Takes out?', 'No', 'No', 'Yes'],
      ],
    },
    after: {
      heading: 'Looking after it', dos: ['Eat soft food for the first few days', 'Brush twice a day and clean around the implant', 'Keep your regular checkups'],
      donts: ['Do not smoke while it heals: it raises the risk of failure', 'Do not chew on the area until you are told it is ready'],
      call: 'Call us if there is bleeding that will not stop, growing pain or swelling, or if anything feels loose.',
    },
  },
  'tooth-extraction': {
    glance: [['When', 'The tooth cannot be saved, or keeps causing trouble'], ['During treatment', 'The area is numbed'], ['Gum closes', 'In about 1 to 2 weeks'], ['Bone fills in', 'Over a few months']],
    how: {
      heading: 'How a tooth is taken out', intro: 'You feel pushing, but should not feel sharp pain. If you do, say so and we stop.',
      scene: 'extraction', poster: 'extraction', alt: 'A tooth lifted out of its socket in the jaw',
      steps: [
        ['The area is numbed', 'A local anaesthetic numbs the tooth and the gum around it. We check that it has worked before we start.'],
        ['The tooth is loosened', 'Gentle rocking widens the socket a little and frees the fibres that hold the root.'],
        ['The tooth is lifted out', 'Once it is loose, the tooth comes out in one piece, or in sections if that is easier.'],
        ['A clot forms', 'You bite on gauze. The blood clot covers the bone, so protecting it matters most on the first day.'],
        ['The socket heals', 'Gum closes over in a week or two. New bone slowly fills the space over the next few months.'],
      ],
    },
    more: {
      eyebrow: 'Which kind?', heading: 'Different types of extraction', intro: 'The type depends on how much of the tooth we can reach.', scene: 'wisdom', poster: 'wisdom', alt: 'A tilted wisdom tooth pressing towards the tooth in front of it',
      steps: [
        ['Simple extraction', 'The tooth is above the gum and can be held. It is loosened and lifted straight out.'],
        ['Surgical extraction', 'The tooth has broken near the gum. A small cut in the gum lets us reach the roots, then it is stitched.'],
        ['Tilted wisdom tooth', 'It leans on the tooth in front and is only partly through. It may be taken out in sections.'],
        ['Wisdom tooth lying flat', 'It is trapped under the gum and bone. This is a small operation and may be done by a specialist.'],
      ],
    },
    after: {
      heading: 'The first few days', dos: ['Bite on the gauze for as long as you are told', 'Eat soft, cool food and drink plenty of water', 'From the next day, rinse gently with warm salt water'],
      donts: ['Do not smoke, spit hard or use a straw: these can pull the clot out', 'Do not poke the area or chew on that side', 'Do not take aspirin for the pain unless a doctor has told you to'],
      call: 'Call us if bleeding does not slow with firm pressure, or if pain gets worse after two or three days. For trouble breathing or swallowing, go to a hospital emergency department.',
    },
  },
  'dental-fillings': {
    glance: [['What it fixes', 'Cavities and small chips'], ['Visits', 'Usually 1'], ['During treatment', 'Numbed if needed'], ['Colour', 'Matched to your tooth']],
    how: {
      heading: 'How a filling is done', scene: 'filling', poster: 'filling', alt: 'A back tooth with a cavity in its biting surface',
      steps: [
        ['Decay makes a hole', 'Acid from bacteria softens the enamel until a cavity forms. Early on, you may feel nothing.'],
        ['The decay is removed', 'The soft, damaged part is cleaned out. As much healthy tooth as possible is kept.'],
        ['The filling goes in', 'Tooth-coloured material is added in thin layers. A blue light sets each one hard in seconds.'],
        ['It is shaped and polished', 'We check your bite, smooth the edges and polish it, so it feels like your own tooth.'],
      ],
    },
    kinds: {
      heading: 'Types of filling',
      items: [
        ['Composite', 'Tooth-coloured resin that bonds to the tooth. The most common choice today.'],
        ['Glass ionomer', 'Tooth-coloured and releases some fluoride, but wears faster. Often used near the gum or on milk teeth.'],
        ['Inlay or onlay', 'Made outside the mouth, then fixed in place. It suits a hole too big for a normal filling.'],
      ],
    },
    after: {
      heading: 'Looking after it', dos: ['Wait until the numbness has gone before you eat', 'Brush twice a day with fluoride toothpaste', 'Expect mild sensitivity to cold for a few days'],
      donts: ['Do not chew ice or open packets with your teeth', 'Do not ignore a filling that feels too high'],
      call: 'Call us if it hurts to bite, or if sensitivity lasts more than a couple of weeks.',
    },
  },
  'dental-crowns': {
    glance: [['What it does', 'Covers and protects a weak tooth'], ['Visits', 'Usually 2'], ['During treatment', 'The tooth is numbed'], ['In between', 'You wear a temporary crown']],
    how: {
      heading: 'How a crown is done', scene: 'crowning', poster: 'crowning', alt: 'A crown held above a tooth that has been shaped to receive it',
      steps: [
        ['The tooth is too weak to fill', 'A big cavity, a crack or a root canal can leave too little tooth to hold a normal filling.'],
        ['The tooth is shaped', 'With the tooth numb, the outside is trimmed so that the crown has room to sit over it.'],
        ['A copy is taken', 'A mould or a scan records the exact shape. You go home with a temporary crown.'],
        ['The crown is made', 'A dental lab makes the crown to fit your tooth, your bite and the colour of your other teeth.'],
        ['The crown is fixed on', 'We check the fit and your bite, then cement it in place. It covers the tooth down to the gum.'],
      ],
    },
    kinds: {
      heading: 'What crowns are made of', intro: 'The best choice depends on which tooth it is and how hard you bite.',
      items: [
        ['Zirconia', 'Very strong and tooth-coloured. A common choice for back teeth.'],
        ['Glass ceramic', 'Lets light through like real enamel, so it is often used for front teeth.'],
        ['Porcelain on metal', 'Strong, with a natural front. A thin dark line can show at the gum over time.'],
        ['Full metal', 'Hard-wearing and needs the least trimming, but it is not tooth-coloured.'],
      ],
    },
    after: {
      heading: 'Looking after it', dos: ['Brush along the gum, where the crown meets the tooth', 'Clean between your teeth every day', 'Ask about a night guard if you grind your teeth'],
      donts: ['Do not eat sticky food with a temporary crown', 'Do not bite ice, pens or bottle caps'],
      call: 'Call us if the crown feels loose or high, or if it comes off. Keep it and bring it with you.',
    },
  },
  'teeth-cleaning': {
    glance: [['Also called', 'Scaling and polishing'], ['Visits', 'Usually 1'], ['What it removes', 'Tartar, plaque and surface stains'], ['How often', 'Many people come every 6 months']],
    how: {
      heading: 'How a cleaning is done', scene: 'cleaning', poster: 'cleaning', wide: true, alt: 'Upper front teeth being cleaned along the gumline',
      steps: [
        ['Tartar builds up', 'Plaque that is not brushed away hardens near the gum. Once it is hard, a brush cannot move it.'],
        ['The tartar is scaled off', 'A fine vibrating tip and a water spray break it away from the teeth, one by one.'],
        ['The teeth are polished', 'A soft spinning cup and a mild paste remove surface stains and leave the teeth smooth.'],
        ['Gums can recover', 'With the tartar gone, sore gums can settle. We show you the spots your brush is missing.'],
      ],
    },
    kinds: {
      heading: 'Types of cleaning',
      items: [
        ['Routine cleaning', 'For healthy gums. It clears tartar and stains above the gumline.'],
        ['Deep cleaning', 'For gum disease. It also cleans below the gumline, often over two or more visits with the area numbed.'],
      ],
    },
    after: {
      heading: 'After your cleaning', dos: ['Brush gently, twice a day', 'Use a toothpaste for sensitive teeth if cold drinks sting', 'Clean between your teeth every day'],
      donts: ['Do not smoke or have strong tea or coffee for a few hours: polished teeth can pick up stains', 'Do not stop brushing where the gums are tender'],
      call: 'Call us if your gums still bleed when you brush after two weeks.',
    },
  },
  'clear-aligners': {
    glance: [['What they fix', 'Many crowded, gappy or crooked teeth'], ['Wear time', 'About 20 to 22 hours a day'], ['New set', 'Every 1 to 2 weeks'], ['Total time', 'Months, depending on the plan']],
    how: {
      heading: 'How aligners work', scene: 'aligner', poster: 'aligner', wide: true, alt: 'A clear aligner tray over upper front teeth',
      steps: [
        ['Teeth are out of line', 'Crowded or turned teeth are harder to clean. We check your teeth, gums and bite first.'],
        ['Your teeth are scanned', 'A scan or a mould makes a 3D model. It is used to plan each small move from start to finish.'],
        ['The first tray goes on', 'Each clear tray is slightly straighter than your teeth. It may feel tight for a day or two.'],
        ['Set by set, the teeth move', 'You change to a new tray every week or two. Each one moves the teeth a fraction of a millimetre.'],
        ['A retainer keeps them there', 'Teeth like to drift back. A retainer, often worn at night, holds the result.'],
      ],
    },
    table: {
      heading: 'Aligners or braces?', columns: ['Clear aligners', 'Fixed braces'],
      rows: [
        ['How they look', 'Hard to notice', 'Visible, with metal or ceramic brackets'],
        ['Eating', 'Take them out first', 'Avoid hard and sticky food'],
        ['Cleaning', 'Brush as normal', 'Takes longer, around the wires'],
        ['What it takes', 'You must remember to wear them', 'Always working, nothing to remember'],
        ['Suits', 'Mild to moderate problems', 'Almost all problems, complex ones too'],
      ],
    },
    after: {
      heading: 'Living with aligners', dos: ['Wear them all day, and take them out only to eat and brush', 'Rinse them in cool water', 'Keep them in their case when they are out'],
      donts: ['Do not drink anything but plain water with them in', 'Do not wash them in hot water: they lose their shape'],
      call: 'Call us if a tray cracks or gets lost, or does not fit. Do not skip ahead without asking.',
    },
  },
};
