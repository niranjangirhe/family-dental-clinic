import { Link } from 'react-router';
import { booking, clinic } from '../config/clinic';

/** Every Book now button on the site. Where it goes depends only on `booking` in the config. */
export default function BookLink({ className = 'button', children = 'Book now' }: { className?: string; children?: string }) {
  switch (booking.mode) {
    case 'link': return <a className={className} href={booking.url}>{children}</a>;
    case 'whatsapp': return <a className={className} href={`https://wa.me/${clinic.phone.slice(1)}?text=${encodeURIComponent('Hello, I would like to book a visit.')}`}>{children}</a>;
    case 'phone': return <a className={className} href={`tel:${clinic.phone}`}>{children}</a>;
    default: return <Link className={className} to="/book/">{children}</Link>;
  }
}
