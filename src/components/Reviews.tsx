import { useState } from 'react';
import { clinic } from '../config/clinic';
import { reviews, type Review } from '../data/reviews';
import Icon, { Stars } from './Icon';

function Avatar({ r }: { r: Review }) {
  const [failed, setFailed] = useState(false);
  const initials = r.by.replace(/^Dr /, '').split(' ').slice(0, 2).map((w) => w[0]).join('');
  return (
    <span className="avatar" aria-hidden="true">
      {initials}
      {r.photo && !failed && <img src={`${import.meta.env.BASE_URL}reviews/${r.photo}.jpg`} alt="" width="44" height="44" loading="lazy" onError={() => setFailed(true)} />}
    </span>
  );
}

export const Quotes = ({ list }: { list: Review[] }) => (
  <ul className="quotes" data-rise="children">
    {list.map((r) => (
      <li key={r.by}>
        <div className="quote-top"><Stars value={5} /><span className="tag">{r.about}</span></div>
        <blockquote><p>{r.quote}</p></blockquote>
        <div className="who"><Avatar r={r} /><div><h3>{r.by}</h3><p>{r.when}</p></div></div>
      </li>
    ))}
  </ul>
);

export default function Reviews() {
  return (
    <section className="reviews band" aria-labelledby="reviews">
      <div className="wrap">
        <div className="section-head" data-rise="children">
          <div><p className="eyebrow">Patient reviews</p><h2 id="reviews">What our patients say</h2></div>
          <a className="rating" href={clinic.mapsUrl}>
            <strong>{clinic.rating.value}</strong>
            <span><Stars value={clinic.rating.value} /><u>{clinic.rating.count} Google reviews</u></span>
          </a>
        </div>
        <Quotes list={reviews} />
        <p className="source">Selected five-star Google reviews, as of {clinic.rating.asOf}. Some are shortened. <a className="more" href={clinic.mapsUrl}>Read more on Google<Icon name="arrow" size={16} /></a></p>
      </div>
    </section>
  );
}
