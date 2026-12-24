import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { clinic } from '../config/clinic';
import BookLink from './BookLink';
import { Status } from './Hours';
import Icon from './Icon';
import { address } from './Shell';

/** The top of every inner page: where you are, the title, a short answer, and an optional picture. */
export function PageHead({ crumbs = [], here, title, lead, art, children }: { crumbs?: [string, string][]; /** Short name of this page, shown at the end of the breadcrumb. */ here: string; title: string; lead?: ReactNode; art?: ReactNode; children?: ReactNode }) {
  return (
    <header className={`phead${art ? ' has-art' : ''}`}>
      <div className="wrap phead-grid">
        <div className="phead-copy">
          <nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link>{crumbs.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}<span aria-current="page">{here}</span></nav>
          <h1>{title}</h1>
          {lead && <p className="lead">{lead}</p>}
          {children}
        </div>
        {art && <div className="phead-art">{art}</div>}
      </div>
    </header>
  );
}

export const CallButton = ({ className = 'button ghost' }: { className?: string }) => (
  <a className={className} href={`tel:${clinic.phone}`}><Icon name="phone" size={18} />{clinic.phoneDisplay}</a>
);

/** The contact card that sits beside long pages. */
export function Aside({ title = 'Book a visit' }: { title?: string }) {
  return (
    <aside className="aside">
      <h2>{title}</h2>
      <Status />
      <ul className="facts-list">
        <li><Icon name="phone" /><a href={`tel:${clinic.phone}`}>{clinic.phoneDisplay}</a></li>
        <li><Icon name="pin" /><span>{address}</span></li>
        <li><Icon name="clock" /><Link to="/visit/">Opening hours</Link></li>
      </ul>
      <BookLink>Book a visit</BookLink>
      <a className="more" href={clinic.mapsUrl}>Get directions<Icon name="arrow" size={16} /></a>
    </aside>
  );
}

/** Google's map of the clinic. It loads only when it is near the screen. */
export const ClinicMap = () => (
  <div className="map">
    <iframe src={`${clinic.mapsUrl}&z=16&output=embed`} title={`Map showing ${clinic.shortName}, ${clinic.address.area}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
  </div>
);
