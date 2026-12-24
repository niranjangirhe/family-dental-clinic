import { Link } from 'react-router';
import BookLink from '../components/BookLink';
import Hours from '../components/Hours';
import Icon from '../components/Icon';
import { Aside, CallButton, ClinicMap, PageHead } from '../components/Page';
import Stage from '../components/Stage';
import TreatmentGrid from '../components/TreatmentGrid';
import { clinic } from '../config/clinic';
import { faqs } from '../data/topics';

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

export const Doctor = () => (
  <article>
    <PageHead here="Dr Nitika" title={clinic.doctor} lead={`${clinic.doctor} is the dentist at ${clinic.name} in ${clinic.address.area}, ${clinic.address.city}. Experience: ${clinic.experience.replace('+', ' or more')}.`}>
      <div className="actions" data-cta><BookLink>Book a visit</BookLink><CallButton /></div>
    </PageHead>
    <div className="wrap body-grid">
      <div className="prose">
        <section><h2>Unhurried by design</h2><p>Quality over quantity. Visits are by appointment, so each patient gets proper time, and every step is explained before it starts.</p></section>
        <section><h2>Clean, every time</h2><p>The clinic follows strict sterilisation. If you would like to know how instruments are cleaned, just ask.</p></section>
        <section><h2>What patients say</h2><p>The clinic is rated {clinic.rating.value} on Google from {clinic.rating.count} reviews, as of {clinic.rating.asOf}. <a href={clinic.mapsUrl}>Read them on Google</a></p></section>
      </div>
      <Aside />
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
