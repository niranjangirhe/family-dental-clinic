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
  /** Called when only still pictures will be shown. */
  onStill?: () => void;
  /** Leave the picture out on phones and tablets, so it is not downloaded either. */
  desktopOnly?: boolean;
  children?: ReactNode;
};

/** Shows a still image first, then swaps in live 3D once it is near the screen and ready. */
export default function Stage({ scene, alt, poster = scene, className = '', eager, progress, onApi, onChange, onLive, onStill, desktopOnly, children }: Props) {
  const host = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const latest = useRef({ progress, onApi, onChange, onLive, onStill });
  latest.current = { progress, onApi, onChange, onLive, onStill };

  useEffect(() => {
    const el = host.current!;
    if (!document.documentElement.classList.contains('motion')) return latest.current.onStill?.();
    let dead = false, stop: (() => void) | undefined;
    const scrolled = () => { const r = el.getBoundingClientRect(); return Math.min(1, Math.max(0, 1 - r.bottom / (innerHeight + r.height))); };
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      try {
        const [{ mountStage }, { loadScene }] = await Promise.all([import('../three/engine'), import('../three/scenes')]);
        const { make, files } = await loadScene(scene);
        if (dead) return;
        const s = await mountStage(el, canvas.current!, make, () => (latest.current.progress ?? scrolled)(), (n) => latest.current.onChange?.(n), files);
        if (dead) return s.destroy();
        stop = s.destroy;
        latest.current.onApi?.(s.api);
        latest.current.onLive?.(true);
      } catch (error) {
        // No WebGL: fall back to the still pictures and the plain page layout.
        console.warn('3D is unavailable, showing still images.', error);
        document.documentElement.classList.remove('motion');
        latest.current.onStill?.();
      }
    }, { rootMargin: '500px' });
    io.observe(el);
    return () => { dead = true; io.disconnect(); stop?.(); latest.current.onApi?.(undefined); latest.current.onLive?.(false); delete el.dataset.ready; };
  }, [scene]);

  return (
    <div ref={host} className={`stage ${className}${desktopOnly ? ' desktop-only' : ''}`} data-stage={poster}>
      <picture>
        {desktopOnly && <source media="(max-width: 900px)" srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" />}
        <img src={`${import.meta.env.BASE_URL}posters/${poster}.webp`} alt={alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} />
      </picture>
      <canvas ref={canvas} aria-hidden="true" />
      {children}
    </div>
  );
}
