import type { ReactElement } from 'react';
import { clinic } from './config/clinic';
import { topics } from './data/topics';
import Book from './pages/Book';
import Home from './pages/Home';
import { Doctor, Faq, NotFound, Treatments, Visit } from './pages/Simple';
import TopicPage from './pages/TopicPage';

export type Page = { path: string; title: string; description: string; element: ReactElement };
const full = (t: string) => `${t} | ${clinic.shortName}`;

// Every page listed here is routed in the browser and prerendered to HTML at build time.
export const pages: Page[] = [
  { path: '/', title: `${clinic.shortName}, Balewadi | Dentist near Baner, Pune`, description: `Family dentistry in Balewadi, near Baner, Pune with ${clinic.doctor}. Checkups, kids, root canals and implants. Open seven days. Call ${clinic.phoneDisplay}.`, element: <Home /> },
  ...topics.map((t) => ({ path: `/${t.slug}/`, title: full(t.title), description: t.description, element: <TopicPage key={t.slug} t={t} /> })),
  { path: '/treatments/', title: full('Dental treatments in Balewadi'), description: 'Root canals, implants, extractions, fillings, crowns, cleaning and aligners, each explained step by step in 3D. Balewadi, near Baner, Pune.', element: <Treatments /> },
  { path: '/dr-nitika/', title: full(clinic.doctor), description: `About ${clinic.doctor}, a dentist in Balewadi, Pune with ${clinic.experience} of experience: what a visit is like and what patients say.`, element: <Doctor /> },
  { path: '/visit/', title: full('Address and opening hours'), description: `${clinic.address.street}, ${clinic.address.area}, ${clinic.address.city}. Open Monday to Saturday 9:30 am to 8:30 pm, and Sunday for two short sessions.`, element: <Visit /> },
  { path: '/faq/', title: full('Common questions'), description: 'Sunday hours, appointments, children, payment and other common questions about our dental clinic in Balewadi, Pune.', element: <Faq /> },
  { path: '/book/', title: full('Book a visit'), description: `Book a dental visit in Balewadi, Pune. Call ${clinic.phoneDisplay}.`, element: <Book /> },
];
export const notFound: Page = { path: '*', title: full('Page not found'), description: 'This page could not be found.', element: <NotFound /> };
