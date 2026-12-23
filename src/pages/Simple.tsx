import { Link } from 'react-router';
import BookLink from '../components/BookLink';
import Hours from '../components/Hours';
import Stage from '../components/Stage';
import type { SceneName } from '../three/scenes';
import { clinic } from '../config/clinic';
import { faqs, treatments } from '../data/topics';

const Friend = ({ scene, alt }: { scene: SceneName; alt: string }) => <Stage eager scene={scene} className="square friend" alt={alt} />;

export const Treatments = () => (
  <article className="plain roomy"><Friend scene="dentist" alt="A smiling tooth dressed as a dentist" /><h1>Treatments</h1><p className="answer">General, family and implant dentistry at our clinic in Balewadi, near Baner, Pune.</p>
    <ul className="list">{treatments.map((t) => <li key={t.name}><h2>{t.to ? <Link to={`/${t.to}/`}>{t.name}</Link> : t.name}</h2><p>{t.line}</p></li>)}</ul>
    <BookLink />
  </article>
);
export const Doctor = () => (
  <article className="plain"><Friend scene="dentist" alt="A smiling tooth dressed as a dentist" /><h1>{clinic.doctor}</h1>
    <p className="answer">{clinic.doctor} is the dentist at {clinic.name} in Balewadi, Pune. Experience: {clinic.experience.replace('+', ' or more')}.</p>
    <div className="qa">
      <section><h2>Unhurried by design</h2><div><p>Quality over quantity. Visits are by appointment, so each patient gets proper time, and every step is explained before it starts.</p></div></section>
      <section><h2>Clean, every time</h2><div><p>The clinic follows strict sterilisation. If you would like to know how instruments are cleaned, just ask.</p></div></section>
      <section><h2>What patients say</h2><div><p>The clinic is rated {clinic.rating.value} on Google from {clinic.rating.count} reviews, as of {clinic.rating.asOf}. <a href={clinic.mapsUrl}>Read them on Google</a></p></div></section>
    </div><BookLink />
  </article>
);
export const Visit = () => (
  <article className="plain"><Friend scene="wave" alt="A smiling tooth with a bow, waving" /><h1>Visit us in Balewadi</h1>
    <p className="answer">{clinic.address.street}, {clinic.address.area}, {clinic.address.city}, {clinic.address.region} {clinic.address.postcode}.</p>
    <div className="actions"><a className="button" href={clinic.mapsUrl}>Get directions</a><a className="call" href={`tel:${clinic.phone}`}>{clinic.phoneDisplay}</a></div>
    <Hours />
    <div className="qa"><section><h2>Finding us</h2><div><p>We are in Palladion Square on Baner - Balewadi Road. Come up to the second floor and look for E202. The entrance is wheelchair accessible.</p></div></section>
      <section><h2>Before you come</h2><div><p>Please book first. Bring any recent dental X-rays and a list of medicines you take.</p></div></section></div>
  </article>
);
export const Faq = () => (
  <article className="plain roomy"><Friend scene="reader" alt="A smiling tooth in red glasses" /><h1>Common questions</h1><div className="qa">{faqs.map((f) => <section key={f.q}><h2>{f.q}</h2><div><p>{f.a}</p></div></section>)}</div><BookLink /></article>
);
export const NotFound = () => (
  <article className="plain"><Friend scene="lost" alt="A smiling tooth with a plaster on its head" /><h1>This page has fallen out.</h1><p className="answer">It may have moved. Try the home page, or call us on {clinic.phoneDisplay}.</p><Link className="button" to="/">Go home</Link></article>
);
