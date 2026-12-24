import { clinic } from '../config/clinic';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const minutes = (s: string) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
export const clock = (min: number) => `${((Math.floor(min / 60) + 11) % 12) + 1}:${String(min % 60).padStart(2, '0')} ${min < 720 ? 'am' : 'pm'}`;
export const sessions = (day: string) => clinic.hours.filter((h) => h.days.includes(day)).map((h) => ({ open: minutes(h.open), close: minutes(h.close) }));

/** Clinic-local time, wherever the visitor is. India has no daylight saving. */
export const inPune = (d = new Date()) => { const p = new Date(d.getTime() + 330 * 60000); return { day: DAYS[p.getUTCDay()], min: p.getUTCHours() * 60 + p.getUTCMinutes(), date: p }; };

/** Opening hours as rows for a table, built from the config. Sessions on the same days share a row. */
export const hoursRows = clinic.hours.reduce<{ days: string[]; label: string; times: string[] }[]>((rows, h) => {
  const time = `${clock(minutes(h.open))} to ${clock(minutes(h.close))}`, row = rows.find((r) => r.days.join() === h.days.join());
  if (row) row.times.push(time);
  else rows.push({ days: h.days, label: h.days.length > 1 ? `${h.days[0]} to ${h.days[h.days.length - 1]}` : h.days[0], times: [time] });
  return rows;
}, []);

export function status(d = new Date()) {
  const { day, min } = inPune(d);
  const now = sessions(day).find((s) => min >= s.open && min < s.close);
  if (now) return `Open now, until ${clock(now.close)}`;
  const later = sessions(day).find((s) => min < s.open);
  if (later) return `Closed now, opens at ${clock(later.open)}`;
  const next = DAYS[(DAYS.indexOf(day) + 1) % 7];
  return `Closed now, opens tomorrow at ${clock(sessions(next)[0].open)}`;
}

/** The next `days` days with half-hour slots that have not passed. */
export function slots(days: number, from = new Date()) {
  return Array.from({ length: days }, (_, i) => {
    const { day, min, date } = inPune(new Date(from.getTime() + i * 864e5));
    const times = sessions(day).flatMap((s) => { const out: number[] = []; for (let t = s.open; t + 30 <= s.close; t += 30) if (i > 0 || t > min + 30) out.push(t); return out; });
    return { day, label: `${day.slice(0, 3)} ${date.getUTCDate()}`, times };
  });
}
