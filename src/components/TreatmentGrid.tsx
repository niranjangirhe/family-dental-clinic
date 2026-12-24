import { Link } from 'react-router';
import { treatments } from '../data/topics';
import Icon from './Icon';

// The two treatments with a 3D picture get a large card.
const featured: Record<string, { poster: string; alt: string }> = {
  Implants: { poster: 'implant', alt: 'A dental implant: a metal screw, a connecting post and a white crown' },
  'Root canal': { poster: 'tooth-open', alt: 'A tooth opened to show the pulp and the canals in each root' },
};

/** Every treatment as a card. Cards with their own page are links. */
export default function TreatmentGrid({ feature = true, heading = 'h3' }: { feature?: boolean; heading?: 'h2' | 'h3' }) {
  const H = heading;
  const big = feature ? treatments.filter((t) => featured[t.name]) : [], rest = treatments.filter((t) => !big.includes(t));
  const body = (t: (typeof treatments)[number]) => <><H>{t.name}</H><p>{t.line}</p>{t.to && <span className="go"><Icon name="arrow" size={18} /></span>}</>;
  return (
    <div className="treat" data-rise="children">
      {big.map((t) => (
        <Link key={t.name} className="card feature" to={`/${t.to}/`}>
          <div>{body(t)}</div>
          <img src={`${import.meta.env.BASE_URL}posters/${featured[t.name].poster}.webp`} alt={featured[t.name].alt} loading="lazy" width="320" height="320" />
        </Link>
      ))}
      {rest.map((t) => (t.to ? <Link key={t.name} className="card" to={`/${t.to}/`}>{body(t)}</Link> : <div key={t.name} className="card">{body(t)}</div>))}
    </div>
  );
}
