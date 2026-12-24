import { useEffect, useRef, useState } from 'react';
import BookLink from './BookLink';
import Stage from './Stage';

const layers = [
  ['Enamel', 'The shiny shell. Nothing in your body is harder.'],
  ['Dentin', 'The warm layer underneath. It cushions every bite.'],
  ['Pulp', 'The living middle, full of nerves and blood vessels.'],
  ['Root', 'Wrapped in thin cementum, it anchors the tooth to the jaw.'],
];

/** A 3D tooth that opens up layer by layer. It plays by itself until someone picks a layer. */
export default function Anatomy() {
  const [step, setStep] = useState(0), [live, setLive] = useState(false);
  const box = useRef<HTMLElement>(null), seen = useRef(false), touched = useRef(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { seen.current = e.isIntersecting; }, { threshold: 0.4 });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => { if (seen.current && !touched.current) setStep((s) => (s % layers.length) + 1); }, 3200);
    return () => clearInterval(id);
  }, [live]);
  const pick = (i: number) => { touched.current = true; setStep((s) => (s === i ? 0 : i)); };
  return (
    <section className="anatomy" aria-labelledby="layers" ref={box}>
      <div className="wrap anatomy-grid">
        <div className="anatomy-copy">
          <div className="anatomy-head"><p className="eyebrow">Know your teeth</p><h2 id="layers">Inside a healthy tooth</h2></div>
          <ol className="layers">
            {layers.map(([name, line], i) => (
              <li key={name}>
                <button type="button" aria-pressed={live && step === i + 1} disabled={!live} onClick={() => pick(i + 1)}>
                  <span className="num">{`0${i + 1}`}</span>
                  <span><strong>{name}</strong><span>{line}</span></span>
                </button>
              </li>
            ))}
          </ol>
          <div className="anatomy-end"><p>A quick look now saves a big fix later.</p><BookLink className="button light">Book a checkup</BookLink></div>
        </div>
        <div className="anatomy-art">
          <Stage scene="tooth" poster="tooth-open" className="square" progress={() => step} onLive={setLive} alt="A tooth opened up to show enamel, dentin, pulp and root" />
          {live && <p className="hint">Drag to turn</p>}
        </div>
      </div>
    </section>
  );
}
