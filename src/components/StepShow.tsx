import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { SceneName } from '../three/scenes';
import Stage from './Stage';

type Props = {
  id: string; eyebrow: string; heading: string; intro?: string;
  scene: SceneName; poster: string; alt: string;
  /** Name and one short sentence for each step. */
  steps: [string, string][];
  /** The scene position of the first step. */
  from?: number;
  /** For scenes that are wider than they are tall. */
  wide?: boolean;
  numbered?: boolean; tone?: 'dark' | 'light'; children?: ReactNode;
};

/** A 3D model beside a list. Picking a step moves the model to it; until then it plays by itself. */
export default function StepShow({ id, eyebrow, heading, intro, scene, poster, alt, steps, from = 0, wide, numbered = true, tone = 'dark', children }: Props) {
  const [step, setStep] = useState(0), [live, setLive] = useState(false), [still, setStill] = useState(false);
  const art = useRef<HTMLDivElement>(null), seen = useRef(false), touched = useRef(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { seen.current = e.isIntersecting; }, { threshold: 0.5 });
    io.observe(art.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => { if (seen.current && !touched.current) setStep((s) => (s + 1) % steps.length); }, 4200);
    return () => clearInterval(id);
  }, [live, steps.length]);
  const pick = (i: number) => { touched.current = true; setStep(i); };
  return (
    <section className={`show ${tone}`} aria-labelledby={id}>
      <div className="wrap show-grid">
        <div className="show-head"><p className="eyebrow">{eyebrow}</p><h2 id={id}>{heading}</h2>{intro && <p>{intro}</p>}</div>
        <div className="show-art" ref={art}>
          <Stage scene={scene} poster={poster} className={wide ? 'landscape' : 'square'} progress={() => step + from} onLive={setLive} onStill={() => setStill(true)} alt={alt} />
          {live && <p className="hint">Drag to turn</p>}
        </div>
        <ol className="steps">
          {steps.map(([name, line], i) => (
            <li key={name} data-on={i === step ? '' : undefined}>
              <button type="button" disabled={still} aria-expanded={still || i === step} aria-controls={`${id}-${i}`} onClick={() => pick(i)}>{numbered && <span className="num">{i + 1}</span>}{name}</button>
              <div className="step-text" id={`${id}-${i}`}><p>{line}</p></div>
            </li>
          ))}
        </ol>
        {children && <div className="show-end">{children}</div>}
      </div>
    </section>
  );
}
