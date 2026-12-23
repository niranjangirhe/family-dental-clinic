import { useEffect, useRef } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import Shell from './components/Shell';
import { useMotion } from './lib/useMotion';
import { notFound, pages } from './routes';

export default function App() {
  const { pathname } = useLocation();
  const first = useRef(true);
  useMotion();
  useEffect(() => {
    document.title = (pages.find((p) => p.path === pathname) ?? notFound).title;
    if (first.current) { first.current = false; return; }
    scrollTo({ top: 0, behavior: 'instant' });
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [pathname]);
  return <Shell><Routes>{[...pages, notFound].map((p) => <Route key={p.path} path={p.path} element={p.element} />)}</Routes></Shell>;
}
