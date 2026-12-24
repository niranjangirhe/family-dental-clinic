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
          gsap.from(items, { y: 24, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.07, clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 86%' } });
        }
      });
      undo = () => ctx.revert();
    })();
    return () => { dead = true; undo?.(); };
  }, [pathname]);
}
