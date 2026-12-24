import { useEffect, useState } from 'react';
import { Aside, PageHead } from '../components/Page';
import { booking, clinic } from '../config/clinic';
import { clock, slots } from '../lib/hours';

function Sample() {
  const [days, setDays] = useState<ReturnType<typeof slots>>([]);
  const [day, setDay] = useState(0), [time, setTime] = useState<number>(), [done, setDone] = useState(false);
  useEffect(() => setDays(slots(7).filter((d) => d.times.length)), []);
  if (!days.length) return null;
  const d = days[day];
  if (done) return <div className="booker" role="status"><h2>{d.label}, {clock(time!)}</h2><p>This is where a confirmation would appear. Nothing was booked. For a real visit, please call.</p><button className="button ghost" type="button" onClick={() => { setDone(false); setTime(undefined); }}>Start again</button></div>;
  return (
    <div className="booker">
      <p className="sample">Sample screen. The clinic’s own booking software plugs in here. Nothing is booked or saved.</p>
      <fieldset><legend>Day</legend><div className="chips">{days.map((x, i) => <label key={x.label}><input type="radio" name="day" checked={i === day} onChange={() => { setDay(i); setTime(undefined); }} /><span>{x.label}</span></label>)}</div></fieldset>
      <fieldset><legend>Time</legend><div className="chips">{d.times.map((t) => <label key={t}><input type="radio" name="time" checked={t === time} onChange={() => setTime(t)} /><span>{clock(t)}</span></label>)}</div></fieldset>
      <button className="button" type="button" disabled={time === undefined} onClick={() => setDone(true)}>{time === undefined ? 'Pick a time' : `Try ${d.label}, ${clock(time)}`}</button>
    </div>
  );
}
function Embed({ url }: { url: string }) {
  const [open, setOpen] = useState(false);
  return open ? <iframe className="widget" src={url} title="Book a visit" /> : <button className="button" type="button" onClick={() => setOpen(true)}>Show booking times</button>;
}

export default function Book() {
  const picker = booking.mode === 'demo' || booking.mode === 'embed';
  return (
    <article>
      <PageHead here="Book a visit" title="Book a visit" lead={<>Call <a href={`tel:${clinic.phone}`}>{clinic.phoneDisplay}</a>{picker ? ', or pick a time below.' : ' to book.'}</>} />
      <div className="wrap body-grid">
        <div>
          {booking.mode === 'demo' && <Sample />}
          {booking.mode === 'embed' && <Embed url={booking.url} />}
        </div>
        <Aside title="Prefer to talk?" />
      </div>
    </article>
  );
}
