import { useEffect } from 'react';
import { useLocation } from 'react-router';

/** Scroll reveals. Text is visible by default and only hidden once this script is running. */
export function useMotion() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (!document.documentElement.classList.contains('motion')) return;
    let undo: (() => void) | undefined, dead = false;
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
      if (dead) return;
      gsap.registerPlugin(ScrollTrigger);
      const ctx = gsap.context(() => {
        for (const el of gsap.utils.toArray<HTMLElement>('[data-rise]')) {
          if (el.getBoundingClientRect().top < innerHeight) continue; // never hide what is already on screen
          const items = el.dataset.rise === 'children' ? [...el.children] : el;
          gsap.from(items, { y: 48, opacity: 0, duration: 0.8, ease: 'back.out(1.5)', stagger: 0.06, scrollTrigger: { trigger: el, start: 'top 86%' } });
        }
        for (const el of gsap.utils.toArray<SVGElement>('.ribbon')) {
          gsap.fromTo(el.querySelectorAll('path'), { strokeDasharray: '1 1.2', strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'bottom 75%', scrub: 0.6 } });
        }
      });
      undo = () => ctx.revert();
    })();
    return () => { dead = true; undo?.(); };
  }, [pathname]);
}
