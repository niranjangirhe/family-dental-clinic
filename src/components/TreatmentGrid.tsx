import { Link } from 'react-router';
import { treatments } from '../data/topics';
import Icon from './Icon';

// The treatments people ask about most get a picture, in this order. The first two are larger.
const pictured: Record<string, string> = { 'Root canal': 'rootcanal', Implants: 'implant', Extractions: 'extraction', Cleaning: 'cleaning', Fillings: 'filling', Crowns: 'crowning', Aligners: 'aligner', 'Kids dentistry': 'kids' };

/** Every treatment as a card. Cards with their own page are links. */
export default function TreatmentGrid({ heading = 'h3' }: { heading?: 'h2' | 'h3' }) {
  const H = heading, names = Object.keys(pictured);
  const main = names.map((n) => treatments.find((t) => t.name === n)!), rest = treatments.filter((t) => !pictured[t.name]);
  const body = (t: (typeof treatments)[number]) => <><H>{t.name}</H><p>{t.line}</p>{t.to && <span className="go"><Icon name="arrow" size={18} /></span>}</>;
  return (
    <div className="treat" data-rise="children">
      {main.map((t, i) => (
        <Link key={t.name} className={`card ${i < 2 ? 'feature' : 'pictured'}`} to={`/${t.to}/`}>
          <div>{body(t)}</div>
          <img className={`pic-${pictured[t.name]}`} src={`${import.meta.env.BASE_URL}posters/${pictured[t.name]}.webp`} alt="" loading="lazy" width="320" height="320" />
        </Link>
      ))}
      {rest.map((t) => (t.to ? <Link key={t.name} className="card plain" to={`/${t.to}/`}>{body(t)}</Link> : <div key={t.name} className="card plain">{body(t)}</div>))}
    </div>
  );
}
