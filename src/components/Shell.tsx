import { useEffect, useRef, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { clinic, isDemo } from '../config/clinic';
import { topics } from '../data/topics';
import BookLink from './BookLink';

export const ToothMark = () => (
  <svg className="mark" viewBox="0 0 40 44" aria-hidden="true"><path d="M20 7c-4-4-16-5-17 7-.6 7 3 10 4 16 1 7 2 12 5 12 4 0 3-13 8-13s4 13 8 13c3 0 4-5 5-12 1-6 4.600-9 4-16C36 2 24 3 20 7Z" /></svg>
);
const nav = [['/treatments/', 'Treatments'], ['/kids-dentist/', 'Kids'], ['/dr-nitika/', 'Dr Nitika'], ['/visit/', 'Visit']];

export default function Shell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => { menu.current?.removeAttribute('open'); }, [pathname]);
  const links = nav.map(([to, label]) => <Link key={to} to={to} aria-current={pathname === to ? 'page' : undefined}>{label}</Link>);
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top">
        <Link className="brand" to="/"><ToothMark />{clinic.shortName}</Link>
        <nav className="links" aria-label="Main">{links}</nav>
        <BookLink className="button small" />
        <details className="menu" ref={menu}><summary>Menu</summary><nav aria-label="Menu">{links}<Link to="/faq/">Questions</Link></nav></details>
      </header>
      <main id="main" tabIndex={-1}>{children}</main>
      <footer>
        <div className="foot">
          <address>
            <strong>{clinic.name}</strong><br />
            {clinic.address.street}, {clinic.address.area}, {clinic.address.city}, {clinic.address.region} {clinic.address.postcode}<br />
            <a href={`tel:${clinic.phone}`}>{clinic.phoneDisplay}</a>
          </address>
          <nav aria-label="Treatments and care">{topics.map((t) => <Link key={t.slug} to={`/${t.slug}/`}>{t.nav}</Link>)}</nav>
          <nav aria-label="Clinic"><Link to="/treatments/">All treatments</Link><Link to="/dr-nitika/">Dr Nitika</Link><Link to="/visit/">Visit</Link><Link to="/faq/">Questions</Link></nav>
        </div>
        {isDemo && <p className="demo">Demo site. Services, ages seen, languages and payment options are assumed until the clinic confirms them.</p>}
      </footer>
      <div className="bar"><a className="button quiet" href={`tel:${clinic.phone}`}>Call</a><BookLink /></div>
    </>
  );
}
