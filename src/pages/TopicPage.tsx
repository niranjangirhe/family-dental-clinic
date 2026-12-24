import { Link } from 'react-router';
import BookLink from '../components/BookLink';
import KidsGame from '../components/KidsGame';
import Icon from '../components/Icon';
import { Aside, CallButton, PageHead } from '../components/Page';
import Stage from '../components/Stage';
import StepShow from '../components/StepShow';
import { guides } from '../data/guides';
import { topic, type Topic } from '../data/topics';

export default function TopicPage({ t }: { t: Topic }) {
  const g = guides[t.slug];
  const art = g ? <dl className="glance">{g.glance.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    : t.scene === 'kids' ? <KidsGame />
    : <Stage eager scene={t.scene!} className={t.scene === 'family' ? 'wide' : 'square'} alt={t.alt!} progress={() => 0.9} />;
  return (
    <article className={`topic topic-${g ? 'guide' : t.scene}`}>
      <PageHead crumbs={[['/treatments/', 'Treatments']]} here={t.nav} title={t.h1} lead={t.answer} art={art}>
        <div className="actions" data-cta><BookLink>Book a visit</BookLink><CallButton /></div>
      </PageHead>
      {g && <StepShow id="how" eyebrow="Step by step" {...g.how} />}
      {g?.more && <StepShow id="more" tone="light" numbered={false} {...g.more} />}
      {g?.kinds && (
        <section className="wrap block" aria-labelledby="kinds">
          <div className="block-head"><h2 id="kinds">{g.kinds.heading}</h2>{g.kinds.intro && <p>{g.kinds.intro}</p>}</div>
          <ul className="kinds" data-rise="children">{g.kinds.items.map(([name, line]) => <li key={name}><h3>{name}</h3><p>{line}</p></li>)}</ul>
        </section>
      )}
      {g?.table && (
        <section className="wrap block" aria-labelledby="compare">
          <div className="block-head"><h2 id="compare">{g.table.heading}</h2></div>
          <div className="compare">
            <table>
              <thead><tr><td />{g.table.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
              <tbody>{g.table.rows.map(([name, ...cells]) => <tr key={name}><th scope="row">{name}</th>{cells.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </section>
      )}
      {g?.after && (
        <section className="wrap block" aria-labelledby="after">
          <div className="block-head"><h2 id="after">{g.after.heading}</h2></div>
          <div className="after">
            <div className="do"><h3>Do</h3><ul>{g.after.dos.map((x) => <li key={x}><Icon name="check" size={18} />{x}</li>)}</ul></div>
            <div className="dont"><h3>Avoid</h3><ul>{g.after.donts.map((x) => <li key={x}><Icon name="close" size={18} />{x}</li>)}</ul></div>
            <p className="when"><Icon name="phone" />{g.after.call}</p>
          </div>
        </section>
      )}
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
