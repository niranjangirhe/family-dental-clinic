import { Link } from 'react-router';
import BookLink from '../components/BookLink';
import KidsGame from '../components/KidsGame';
import Stage from '../components/Stage';
import { clinic } from '../config/clinic';
import { topic, type Topic } from '../data/topics';

export default function TopicPage({ t }: { t: Topic }) {
  return (
    <article className="topic">
      <div className="intro">
        <div><h1>{t.h1}</h1><p className="answer">{t.answer}</p><div className="actions"><BookLink /><a className="call" href={`tel:${clinic.phone}`}>{clinic.phoneDisplay}</a></div></div>
        {t.scene === 'kids' ? <KidsGame /> : <Stage eager scene={t.scene} poster={t.poster} className={t.scene === 'family' ? 'wide' : 'square'} alt={t.alt} progress={t.hold === undefined ? t.scene === 'family' || t.scene === 'months' ? () => 0.9 : undefined : () => t.hold!} />}
      </div>
      <div className="qa">{t.sections.map((s) => <section key={s.q} data-rise><h2>{s.q}</h2><div>{s.a.map((p) => <p key={p}>{p}</p>)}</div></section>)}</div>
      <p className="note">General information, not a diagnosis. Your dentist will advise you after an examination.</p>
      <nav className="related" aria-label="Related pages">{t.related.map((s) => <Link key={s} to={`/${s}/`}>{topic(s).nav}</Link>)}</nav>
    </article>
  );
}
