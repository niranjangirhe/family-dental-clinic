import { Link } from 'react-router';
import BookLink from '../components/BookLink';
import Icon from '../components/Icon';
import KidsGame from '../components/KidsGame';
import { Aside, CallButton, PageHead } from '../components/Page';
import Stage from '../components/Stage';
import { topic, type Topic } from '../data/topics';

export default function TopicPage({ t }: { t: Topic }) {
  const art = t.scene === 'kids' ? <KidsGame /> : <Stage eager scene={t.scene} poster={t.poster} className={t.scene === 'family' ? 'wide' : 'square'} alt={t.alt} progress={t.hold === undefined ? t.scene === 'family' || t.scene === 'months' ? () => 0.9 : undefined : () => t.hold!} />;
  return (
    <article className={`topic topic-${t.scene}`}>
      <PageHead crumbs={[['/treatments/', 'Treatments']]} here={t.nav} title={t.h1} lead={t.answer} art={art}>
        <div className="actions" data-cta><BookLink>Book a visit</BookLink><CallButton /></div>
      </PageHead>
      <div className="wrap body-grid">
        <div className="prose">
          {t.sections.map((s) => <section key={s.q} data-rise><h2>{s.q}</h2>{s.a.map((p) => <p key={p}>{p}</p>)}</section>)}
          <p className="note">General information, not a diagnosis. Your dentist will advise you after an examination.</p>
        </div>
        <Aside />
      </div>
      <nav className="wrap related" aria-labelledby="related">
        <h2 id="related">Related care</h2>
        <div>{t.related.map((s) => <Link key={s} className="card" to={`/${s}/`}><h3>{topic(s).nav}</h3><p>{topic(s).h1}</p><span className="go"><Icon name="arrow" size={18} /></span></Link>)}</div>
      </nav>
    </article>
  );
}
