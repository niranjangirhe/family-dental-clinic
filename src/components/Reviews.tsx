import { useState } from 'react';
import { clinic } from '../config/clinic';
import { reviews, type Review } from '../data/reviews';

const Stars = ({ value }: { value: number }) => (
  <span className="stars" role="img" aria-label={`${value} out of 5 stars`} style={{ '--fill': `${(value / 5) * 100}%` } as React.CSSProperties} />
);

function Avatar({ r }: { r: Review }) {
  const [failed, setFailed] = useState(false);
  const initials = r.by.replace(/^Dr /, '').split(' ').slice(0, 2).map((w) => w[0]).join('');
  return (
    <span className="avatar" aria-hidden="true">
      {initials}
      {r.photo && !failed && <img src={`${import.meta.env.BASE_URL}reviews/${r.photo}.jpg`} alt="" width="56" height="56" loading="lazy" onError={() => setFailed(true)} />}
    </span>
  );
}

export default function Reviews() {
  return (
    <section className="reviews" aria-labelledby="reviews">
      <div className="reviews-head" data-rise="children">
        <h2 id="reviews">What our patients say</h2>
        <a className="rating" href={clinic.mapsUrl}>
          <strong>{clinic.rating.value}</strong>
          <span><Stars value={clinic.rating.value} /><u>{clinic.rating.count} Google reviews</u></span>
        </a>
      </div>
      <ul className="cards" data-rise="children">
        {reviews.map((r) => (
          <li key={r.by}>
            <div className="who"><Avatar r={r} /><div><h3>{r.by}</h3><p>{r.when}</p></div></div>
            <Stars value={5} />
            <blockquote><p>{r.quote}</p></blockquote>
            <p className="about">{r.about}</p>
          </li>
        ))}
      </ul>
      <p className="source">Selected five-star Google reviews, as of {clinic.rating.asOf}. Some are shortened. <a href={clinic.mapsUrl}>Read more on Google</a></p>
    </section>
  );
}
