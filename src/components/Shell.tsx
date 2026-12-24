import { useEffect, useRef, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { clinic, isDemo } from '../config/clinic';
import { hoursRows } from '../lib/hours';
import { topics } from '../data/topics';
import BookLink from './BookLink';
import { Status } from './Hours';
import Icon from './Icon';

export const ToothMark = () => (
  <svg className="mark" viewBox="-8 -6 56 56" aria-hidden="true"><rect x="-8" y="-6" width="56" height="56" rx="16" /><path d="M20 7c-4-4-16-5-17 7-.6 7 3 10 4 16 1 7 2 12 5 12 4 0 3-13 8-13s4 13 8 13c3 0 4-5 5-12 1-6 4.600-9 4-16C36 2 24 3 20 7Z" /></svg>
);
const nav = [['/treatments/', 'Treatments'], ['/kids-dentist/', 'Kids'], ['/dr-nitika/', 'Dr Nitika'], ['/visit/', 'Visit'], ['/faq/', 'Questions']];
export const address = `${clinic.address.street}, ${clinic.address.area}, ${clinic.address.city} ${clinic.address.postcode}`;

export default function Shell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => { menu.current?.removeAttribute('open'); }, [pathname]);
  // On phones the Call and Book bar stays out of the way while the page's own buttons are on screen.
  useEffect(() => {
    const cta = document.querySelector('[data-cta]'), root = document.documentElement;
    if (!cta) return;
    const io = new IntersectionObserver(([e]) => root.toggleAttribute('data-cta-visible', e.isIntersecting));
    io.observe(cta);
    return () => { io.disconnect(); root.removeAttribute('data-cta-visible'); };
  }, [pathname]);
  const links = nav.map(([to, label]) => <Link key={to} to={to} aria-current={pathname === to ? 'page' : undefined}>{label}</Link>);
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top">
        <div className="wrap top-in">
          <Link className="brand" to="/"><ToothMark /><span>{clinic.shortName}<small>{clinic.address.area}, {clinic.address.city}</small></span></Link>
          <nav className="links" aria-label="Main">{links}</nav>
          <a className="top-call" href={`tel:${clinic.phone}`}><Icon name="phone" size={17} />{clinic.phoneDisplay}</a>
          <BookLink className="button small">Book a visit</BookLink>
          <details className="menu" ref={menu}>
            <summary aria-label="Menu"><Icon name="menu" size={24} /><Icon name="close" size={24} /></summary>
            <div className="sheet">
              <nav aria-label="Menu">{links}</nav>
              <Status />
              <div className="sheet-actions"><a className="button ghost" href={`tel:${clinic.phone}`}><Icon name="phone" size={18} />Call</a><BookLink>Book a visit</BookLink></div>
            </div>
          </details>
        </div>
      </header>
      <main id="main" tabIndex={-1}>{children}</main>
      <footer className="foot">
        <div className="wrap">
          <div className="foot-grid">
            <div className="foot-brand">
              <Link className="brand" to="/"><ToothMark /><span>{clinic.shortName}<small>and Implant Center</small></span></Link>
              <address>{clinic.address.street}, {clinic.address.area}, {clinic.address.city}, {clinic.address.region} {clinic.address.postcode}</address>
              <p><a href={`tel:${clinic.phone}`}>{clinic.phoneDisplay}</a><a href={clinic.mapsUrl}>Get directions</a></p>
            </div>
            <nav aria-label="Treatments and care"><h2>Care</h2>{topics.map((t) => <Link key={t.slug} to={`/${t.slug}/`}>{t.nav}</Link>)}</nav>
            <nav aria-label="Clinic"><h2>Clinic</h2><Link to="/treatments/">All treatments</Link><Link to="/dr-nitika/">Dr Nitika</Link><Link to="/visit/">Visit</Link><Link to="/faq/">Questions</Link><Link to="/book/">Book a visit</Link></nav>
            <div><h2>Opening hours</h2><dl>{hoursRows.map((r) => <div key={r.label}><dt>{r.label}</dt>{r.times.map((t) => <dd key={t}>{t}</dd>)}</div>)}</dl></div>
          </div>
          {isDemo && <p className="demo">Demo site. Services, ages seen, languages and payment options are assumed until the clinic confirms them.</p>}
        </div>
      </footer>
      <div className="bar"><a className="button ghost" href={`tel:${clinic.phone}`}><Icon name="phone" size={18} />Call</a><BookLink>Book a visit</BookLink></div>
    </>
  );
}
