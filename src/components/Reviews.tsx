import { clinic } from '../config/clinic';
import { featured, reviews, type Review } from '../data/reviews';
import Stage from './Stage';

const Bubble = ({ r }: { r: Review }) => (
  <li>
    <h3>{r.topic}</h3>
    {r.quote ? <blockquote><p>“{r.quote}”</p>{r.by && <cite>{r.by}, on Google</cite>}</blockquote> : <p>{r.story}</p>}
  </li>
);

export default function Reviews() {
  return (
    <section className="reviews" aria-labelledby="reviews">
      <div className="say">
        <figure data-rise>
          <blockquote id="reviews"><h2>“{featured.quote}”</h2></blockquote>
          <figcaption>{featured.by}, on Google</figcaption>
        </figure>
        <a className="rating" href={clinic.mapsUrl}><strong>{clinic.rating.value}</strong><span>from {clinic.rating.count} Google reviews<br /><small>as of {clinic.rating.asOf}</small></span></a>
      </div>
      <ul className="bubbles" data-rise="children">{reviews.map((r) => <Bubble key={r.topic} r={r} />)}</ul>
      <Stage scene="trio" className="trio" alt="Three smiling teeth: one in a propeller cap, one in headphones and one with a bow" />
      <p className="source">Stories summarised in our words from public Google reviews. <a href={clinic.mapsUrl}>Read them all on Google</a></p>
    </section>
  );
}
