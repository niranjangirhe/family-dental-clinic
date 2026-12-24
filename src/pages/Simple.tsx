import { Link } from 'react-router';
import BookLink from '../components/BookLink';
import Hours from '../components/Hours';
import Icon from '../components/Icon';
import { Aside, CallButton, ClinicMap, PageHead } from '../components/Page';
import Stage from '../components/Stage';
import TreatmentGrid from '../components/TreatmentGrid';
import { Quotes } from '../components/Reviews';
import { clinic, doctorProfile } from '../config/clinic';
import { reviews } from '../data/reviews';
import { faqs, topic } from '../data/topics';

const Cta = () => (
  <section className="wrap"><div className="cta"><div><h2>Ready when you are.</h2><p>Book a visit, or call us and tell us what is wrong.</p></div><div className="actions"><BookLink className="button light">Book a visit</BookLink><CallButton className="button outline-light" /></div></div></section>
);

export const Treatments = () => (
  <article>
    <PageHead here="Treatments" title="Treatments" lead={`General, family and implant dentistry at our clinic in ${clinic.address.area}, near Baner, ${clinic.address.city}.`} />
    <div className="wrap page-body"><TreatmentGrid heading="h2" /></div>
    <Cta />
  </article>
);

const years = clinic.experience.split(' ')[0];
const visit: [string, string][] = [
  ['You tell us what is wrong', 'Or that nothing is, and you would just like a check. Bring recent X-rays and a list of your medicines.'],
  ['We look, then explain', 'You hear what we found, which options you have and what each one involves, in plain words.'],
  ['You decide', 'Ask anything you like. Treatment starts once you know what will happen and are happy to go ahead.'],
  ['We go at your pace', 'Visits are by appointment, so there is time to stop, rest or ask a question.'],
];
// Reviews about how the dentist works, rather than about the clinic.
const about = ['Rituja Bande', 'Vikram Annaiah', 'Dr Shraddha Saglani'].map((by) => reviews.find((r) => r.by === by)!);
const often = ['root-canal', 'dental-implants', 'tooth-extraction', 'kids-dentist'];

export const Doctor = () => (
  <article>
    <PageHead
      here="Dr Nitika" title={clinic.doctor}
      lead={`${clinic.doctor} is the dentist at ${clinic.name} in ${clinic.address.area}, ${clinic.address.city}, with ${clinic.experience.replace('+', ' or more')} of experience.`}
      art={doctorProfile.photo ? <img className="portrait" src={`${import.meta.env.BASE_URL}${doctorProfile.photo}`} alt={clinic.doctor} /> : (
        <ul className="stats">
          <li><strong>{years}</strong><span>years of practice</span></li>
          <li><strong>{clinic.rating.value}</strong><span>average of {clinic.rating.count} Google reviews</span></li>
          <li><strong>7 days</strong><span>open every week, with short sessions on Sunday</span></li>
        </ul>
      )}
    >
      <div className="actions" data-cta><BookLink>Book a visit</BookLink><CallButton /></div>
    </PageHead>
    <section className="wrap block" aria-labelledby="visit-steps">
      <div className="block-head"><h2 id="visit-steps">What a visit is like</h2><p>Unhurried by design. The same four steps, whether it is a checkup or an implant.</p></div>
      <ol className="kinds counted" data-rise="children">{visit.map(([name, line]) => <li key={name}><h3>{name}</h3><p>{line}</p></li>)}</ol>
    </section>
    <section className="band" aria-labelledby="said">
      <div className="wrap">
        <div className="block-head"><h2 id="said">In patients’ words</h2><p>From Google reviews that talk about Dr Nitika.</p></div>
        <Quotes list={about} />
        <p className="source">As of {clinic.rating.asOf}. <a className="more" href={clinic.mapsUrl}>Read all {clinic.rating.count} on Google<Icon name="arrow" size={16} /></a></p>
      </div>
    </section>
    <div className="wrap body-grid after-band">
      <div className="prose">
        {(doctorProfile.qualifications.length > 0 || doctorProfile.registration) && (
          <section><h2>Qualifications</h2>{doctorProfile.qualifications.map((q) => <p key={q}>{q}</p>)}{doctorProfile.registration && <p>Dental Council registration: {doctorProfile.registration}</p>}</section>
        )}
        <section><h2>Who we see</h2><p>Children, parents and grandparents. If dentists make you nervous, say so when you book, so we know before you arrive.</p></section>
        <section><h2>Clean, every time</h2><p>The clinic follows strict sterilisation. If you would like to know how instruments are cleaned, just ask.</p></section>
        <section><h2>How treatments are done</h2><p>Step-by-step guides, with 3D models you can turn:</p>
          <ul className="guide-links">{often.map((s) => <li key={s}><Link className="more" to={`/${s}/`}>{topic(s).nav}<Icon name="arrow" size={16} /></Link></li>)}</ul>
        </section>
      </div>
      <Aside title="See Dr Nitika" />
    </div>
  </article>
);

export const Visit = () => (
  <article>
    <PageHead here="Visit" title={`Visit us in ${clinic.address.area}`} lead={`${clinic.address.street}, ${clinic.address.area}, ${clinic.address.city}, ${clinic.address.region} ${clinic.address.postcode}.`}>
      <div className="actions" data-cta><a className="button" href={clinic.mapsUrl}><Icon name="pin" size={18} />Get directions</a><CallButton /></div>
    </PageHead>
    <div className="wrap visit-grid page-body">
      <div className="visit-copy">
        <h2>Opening hours</h2>
        <Hours />
        <div className="prose">
          <section><h2>Finding us</h2><p>We are in Palladion Square on Baner - Balewadi Road. Come up to the second floor and look for E202. The entrance is wheelchair accessible.</p></section>
          <section><h2>Before you come</h2><p>Please book first. Bring any recent dental X-rays and a list of medicines you take.</p></section>
        </div>
      </div>
      <ClinicMap />
    </div>
  </article>
);

export const Faq = () => (
  <article>
    <PageHead here="Questions" title="Common questions" lead={<>Short answers to what patients ask us most. For anything else, call <a href={`tel:${clinic.phone}`}>{clinic.phoneDisplay}</a>.</>} />
    <div className="wrap body-grid">
      <div className="prose">{faqs.map((f) => <section key={f.q}><h2>{f.q}</h2><p>{f.a}</p></section>)}</div>
      <Aside />
    </div>
  </article>
);

export const NotFound = () => (
  <article className="lost">
    <div className="wrap">
      <Stage eager scene="lost" className="square" alt="A smiling tooth with a plaster on its head" />
      <h1>This page has fallen out.</h1>
      <p className="lead">It may have moved. Try the home page, or call us on {clinic.phoneDisplay}.</p>
      <Link className="button" to="/">Go home</Link>
    </div>
  </article>
);
