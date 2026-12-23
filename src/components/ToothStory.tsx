import { useEffect, useRef } from 'react';
import { clinic } from '../config/clinic';
import BookLink from './BookLink';
import Stage from './Stage';

const layers = [
  ['Enamel', 'The shiny shell. Nothing in your body is harder.'],
  ['Dentin', 'The warm layer underneath. It cushions every bite.'],
  ['Pulp', 'The living middle, full of nerves and blood vessels.'],
  ['Root', 'Wrapped in thin cementum, it anchors the tooth to the jaw.'],
];

export default function ToothStory() {
  const story = useRef<HTMLDivElement>(null);
  const progress = () => {
    const r = story.current?.getBoundingClientRect();
    return r ? Math.min(5, Math.max(0, (-r.top / (r.height - innerHeight)) * 5)) : 0;
  };
  useEffect(() => {
    const on = () => { story.current!.dataset.step = String(Math.round(progress())); };
    on(); addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  return (
    <div className="story" ref={story} data-step="0">
      <div className="track"><div className="pin"><div className="disc" /><Stage scene="tooth" eager progress={progress} alt="A healthy white molar with two roots" /></div></div>
      <section className="panel hero">
        <div>
          <h1>Your family’s teeth, taken care of.</h1>
          <p>Family dentistry with {clinic.doctor} in Balewadi, near Baner, Pune.</p>
          <div className="actions"><BookLink /><a className="call" href={`tel:${clinic.phone}`}>{clinic.phoneDisplay}</a></div>
        </div>
      </section>
      <section className="layers" aria-labelledby="layers">
        <img className="still" src={`${import.meta.env.BASE_URL}posters/tooth-open.webp`} alt="A tooth opened up to show enamel, dentin, pulp and root" loading="lazy" />
        {layers.map(([name, line], i) => (
          <div className="panel" key={name}><div>{i === 0 && <h2 id="layers" className="lead">Inside a healthy tooth</h2>}<h3>{name}</h3><p>{line}</p></div></div>
        ))}
      </section>
      <section className="panel"><div><h2>Keep it all in one piece.</h2><p>A quick look now saves a big fix later.</p><BookLink>Book a checkup</BookLink></div></section>
    </div>
  );
}
