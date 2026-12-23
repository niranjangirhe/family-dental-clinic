import { useEffect, useRef, type ReactNode } from 'react';
import type { StageApi } from '../three/engine';
import type { SceneName } from '../three/scenes';

type Props = {
  scene: SceneName;
  /** Describes the picture for people who cannot see it. */
  alt: string;
  poster?: string;
  className?: string;
  eager?: boolean;
  progress?: () => number;
  onApi?: (api?: StageApi) => void;
  onChange?: (left: number) => void;
  onLive?: (live: boolean) => void;
  children?: ReactNode;
};

/** Shows a still image first, then swaps in live 3D once it is near the screen and ready. */
export default function Stage({ scene, alt, poster = scene, className = '', eager, progress, onApi, onChange, onLive, children }: Props) {
  const host = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const latest = useRef({ progress, onApi, onChange, onLive });
  latest.current = { progress, onApi, onChange, onLive };

  useEffect(() => {
    const el = host.current!;
    if (!document.documentElement.classList.contains('motion')) return;
    let dead = false, stop: (() => void) | undefined;
    const scrolled = () => { const r = el.getBoundingClientRect(); return Math.min(1, Math.max(0, 1 - r.bottom / (innerHeight + r.height))); };
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      try {
        const [{ mountStage }, { scenes }] = await Promise.all([import('../three/engine'), import('../three/scenes')]);
        if (dead) return;
        const s = await mountStage(el, canvas.current!, scenes[scene], () => (latest.current.progress ?? scrolled)(), (n) => latest.current.onChange?.(n));
        if (dead) return s.destroy();
        stop = s.destroy;
        latest.current.onApi?.(s.api);
        latest.current.onLive?.(true);
      } catch (error) {
        // No WebGL: fall back to the still pictures and the plain page layout.
        console.warn('3D is unavailable, showing still images.', error);
        document.documentElement.classList.remove('motion');
      }
    }, { rootMargin: '500px' });
    io.observe(el);
    return () => { dead = true; io.disconnect(); stop?.(); latest.current.onApi?.(undefined); latest.current.onLive?.(false); delete el.dataset.ready; };
  }, [scene]);

  return (
    <div ref={host} className={`stage ${className}`} data-stage={poster}>
      <img src={`${import.meta.env.BASE_URL}posters/${poster}.webp`} alt={alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} />
      <canvas ref={canvas} aria-hidden="true" />
      {children}
    </div>
  );
}
