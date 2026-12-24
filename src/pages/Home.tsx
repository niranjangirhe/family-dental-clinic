import { Link } from 'react-router';
import Anatomy from '../components/Anatomy';
import BookLink from '../components/BookLink';
import Hours, { Status } from '../components/Hours';
import Icon, { Stars, type IconName } from '../components/Icon';
import KidsGame from '../components/KidsGame';
import { CallButton, ClinicMap } from '../components/Page';
import Reviews from '../components/Reviews';
import { address } from '../components/Shell';
import Stage from '../components/Stage';
import TreatmentGrid from '../components/TreatmentGrid';
import { clinic } from '../config/clinic';
import { reviews } from '../data/reviews';
import { hoursRows } from '../lib/hours';

const years = clinic.experience.split(' ')[0];
const names = clinic.doctor.replace(/^Dr /, '').split(' '), initials = names[0][0] + names[names.length - 1][0];
// One patient's own words about the dentist: the first sentence of their review.
const said = reviews.find((r) => r.quote.startsWith('Dr Nitika'));
const promises: [IconName, string, string][] = [
  ['clock', 'Time for every patient', 'Visits are by appointment, so each patient gets proper time.'],
  ['chat', 'Explained before it starts', 'You hear what we found and what happens next, before any treatment begins.'],
  ['shield', 'Strict sterilisation', 'If you would like to know how instruments are cleaned, just ask.'],
  ['calendar', 'Open seven days', `${hoursRows[0].label}, ${hoursRows[0].times[0]}. Two short sessions on Sunday.`],
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Family and implant dentistry in {clinic.address.area}, {clinic.address.city}</p>
            <h1>Your family’s teeth, <em>taken care of.</em></h1>
            <p className="lead">Checkups, children’s dentistry, root canals and implants with {clinic.doctor}, near Baner. Unhurried visits, seven days a week.</p>
            <div className="actions" data-cta><BookLink>Book a visit</BookLink><CallButton /></div>
            <ul className="proof">
              <li><a href={clinic.mapsUrl}><strong>{clinic.rating.value}<Stars value={clinic.rating.value} /></strong><span>{clinic.rating.count} Google reviews</span></a></li>
              <li><strong>{years}</strong><span>years of practice</span></li>
              <li><strong>7 days</strong><span>open every week</span></li>
            </ul>
          </div>
          <div className="hero-art">
            <Stage scene="tooth" eager desktopOnly className="square" progress={() => 0} alt="A healthy white molar with two roots" />
            <Status className="chip" />
            <p className="chip who-chip"><span className="avatar" aria-hidden="true">{initials}</span><span><strong>{clinic.doctor}</strong>Dentist, {clinic.experience}</span></p>
          </div>
        </div>
      </section>

      <section className="promises" aria-label="How we work">
        <ul className="wrap" data-rise="children">
          {promises.map(([icon, title, line]) => <li key={title}><span className="badge"><Icon name={icon} size={22} /></span><h2>{title}</h2><p>{line}</p></li>)}
        </ul>
      </section>

      <section className="section" aria-labelledby="treatments">
        <div className="wrap">
          <div className="section-head" data-rise="children">
            <div><p className="eyebrow">Treatments</p><h2 id="treatments">From a first checkup to a new tooth</h2></div>
            <Link className="more" to="/treatments/">All treatments<Icon name="arrow" size={16} /></Link>
          </div>
          <TreatmentGrid />
        </div>
      </section>

      <Anatomy />

      <section className="section" aria-labelledby="ages">
        <div className="wrap">
          <div className="section-head" data-rise="children">
            <div><p className="eyebrow">For every age</p><h2 id="ages">Big teeth, small teeth, wobbly teeth</h2></div>
            <p>One dentist for everyone at your table, from a first tooth to a full set.</p>
          </div>
          <div className="ages">
            <div className="kids">
              <KidsGame />
              <div className="kids-copy" data-rise="children">
                <p className="eyebrow">Children</p>
                <h3>Happy little teeth start here.</h3>
                <p>First visits are slow and friendly. We count teeth, we don’t rush.</p>
                <Link className="more" to="/kids-dentist/">Your child’s first visit<Icon name="arrow" size={16} /></Link>
              </div>
            </div>
            <div className="ages-side" data-rise="children">
              <Link className="card" to="/family-dentistry/"><p className="eyebrow">Families</p><h3>One dentist for the whole family</h3><p>Children, parents and grandparents, seen in one place.</p><span className="go"><Icon name="arrow" size={18} /></span></Link>
              <Link className="card" to="/dental-checkups/"><p className="eyebrow">Checkups</p><h3>See you in six months</h3><p>Check, clean, smile, repeat. Usually twice a year, or as your dentist advises.</p><span className="go"><Icon name="arrow" size={18} /></span></Link>
            </div>
          </div>
        </div>
      </section>

      <Reviews />

      <section className="section" aria-labelledby="dentist">
        <div className="wrap">
          <div className="doctor" data-rise="children">
            <div className="doctor-copy">
              <p className="eyebrow">Your dentist</p>
              <h2 id="dentist">{clinic.doctor}</h2>
              <p className="lead">{clinic.experience} of looking after teeth, one unhurried patient at a time.</p>
              <Link className="button" to="/dr-nitika/">Meet Dr Nitika</Link>
            </div>
            <div className="doctor-side">
              <ul className="stats">
                <li><strong>{years}</strong><span>years of practice</span></li>
                <li><strong>{clinic.rating.value}</strong><span>average of {clinic.rating.count} Google reviews</span></li>
              </ul>
              {said && <figure className="said"><blockquote><p>{said.quote.split('. ')[0]}.</p></blockquote><figcaption>{said.by}, Google review</figcaption></figure>}
            </div>
          </div>
        </div>
      </section>

      <section className="section visit" aria-labelledby="visit">
        <div className="wrap visit-grid">
          <div className="visit-copy" data-rise="children">
            <p className="eyebrow">Visit us</p>
            <h2 id="visit">Come and say hello.</h2>
            <ul className="facts-list">
              <li><Icon name="pin" /><span>{address}</span></li>
              <li><Icon name="access" /><span>Wheelchair-accessible entrance</span></li>
            </ul>
            <Hours />
            <div className="actions"><BookLink>Book a visit</BookLink><a className="button ghost" href={clinic.mapsUrl}><Icon name="pin" size={18} />Get directions</a></div>
          </div>
          <ClinicMap />
        </div>
      </section>
    </>
  );
}
