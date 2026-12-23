import { Link } from 'react-router';
import BookLink from '../components/BookLink';
import Care from '../components/Care';
import Hours from '../components/Hours';
import KidsGame from '../components/KidsGame';
import Reviews from '../components/Reviews';
import Ribbon from '../components/Ribbon';
import Stage from '../components/Stage';
import ToothStory from '../components/ToothStory';
import { clinic } from '../config/clinic';

export default function Home() {
  return (
    <>
      <ToothStory />
      <section className="family">
        <div className="center" data-rise="children">
          <h2>Big teeth, small teeth, wobbly teeth.</h2>
          <p>One dentist for every age at your table. <Link to="/family-dentistry/">See family care</Link></p>
        </div>
        <Stage scene="family" className="wide" alt="Four smiling teeth of different sizes, like a family" />
      </section>
      <section className="rhythm">
        <div className="copy" data-rise="children">
          <h2>See you in six months.</h2>
          <p>Check, clean, smile, repeat. Usually twice a year, or as your dentist advises.</p>
          <div className="actions"><BookLink>Book a checkup</BookLink><Link to="/dental-checkups/">What happens in a checkup</Link></div>
        </div>
        <Stage scene="months" className="square" alt="A ring of twelve beads for the months, with a smiling tooth at every sixth month"><span className="six" aria-hidden="true">6<small>months</small></span></Stage>
      </section>
      <section className="kids">
        <KidsGame />
        <div className="copy" data-rise="children">
          <h2>Happy little teeth start here.</h2>
          <p>First visits are slow and friendly. We count teeth, we don’t rush.</p>
          <Link to="/kids-dentist/">Your child’s first visit</Link>
        </div>
      </section>
      <Care />
      <Reviews />
      <section className="doctor">
        <Stage scene="dentist" className="square" alt="A smiling tooth wearing a dentist’s head mirror and waving" />
        <div data-rise="children">
          <h2>{clinic.doctor}</h2>
          <p>{clinic.experience} of looking after teeth, one unhurried patient at a time.</p>
          <Link to="/dr-nitika/">Meet Dr Nitika</Link>
        </div>
      </section>
      <section className="come">
        <Ribbon className="under" box="0 0 1440 260" d="M-60 200 C 240 20 420 240 700 130 S 1180 20 1500 150" />
        <div className="come-grid" data-rise="children">
          <div><h2>Come and say hello.</h2><p>{clinic.address.street}, {clinic.address.area}, {clinic.address.city} {clinic.address.postcode}. Wheelchair-accessible entrance.</p><div className="actions"><BookLink /><a href={clinic.mapsUrl}>Get directions</a></div></div>
          <Hours />
        </div>
      </section>
    </>
  );
}
