import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { treatments } from '../data/topics';
import type { StageApi } from '../three/engine';
import Stage from './Stage';

/** Treatment names beside a character that dresses for whichever one you point at. */
export default function Care() {
  const [on, setOn] = useState(0), [api, setApi] = useState<StageApi>();
  const box = useRef<HTMLElement>(null), touched = useRef(0);
  useEffect(() => { api?.wear(treatments[on].wear); }, [api, on]);
  // Left alone, the character works through the list by itself.
  useEffect(() => {
    if (!api) return;
    const id = setInterval(() => { if (Date.now() - touched.current > 6000 && !box.current?.contains(document.activeElement)) setOn((i) => (i + 1) % treatments.length); }, 2400);
    return () => clearInterval(id);
  }, [api]);
  const pick = (i: number) => { touched.current = Date.now(); setOn(i); };
  return (
    <section className="care" ref={box}>
      <div>
        <h2>What can we help with?</h2>
        <ul>{treatments.map((t, i) => <li key={t.name}><Link to={t.to ? `/${t.to}/` : '/treatments/'} data-on={api && i === on ? '' : undefined} onPointerEnter={() => pick(i)} onFocus={() => pick(i)}>{t.name}</Link></li>)}</ul>
      </div>
      <Stage scene="wardrobe" className="square" alt="A smiling tooth dressed as a dentist" onApi={(a) => setApi(() => a)} />
    </section>
  );
}
