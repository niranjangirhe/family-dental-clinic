import { useEffect, useState } from 'react';
import { hoursRows, inPune, status } from '../lib/hours';

/** Whether the clinic is open right now. Empty until the page has loaded, because prerendered HTML cannot know the time. */
export function useStatus() {
  const [now, setNow] = useState<{ text: string; open: boolean; day: string }>();
  useEffect(() => {
    const set = () => { const text = status(); setNow({ text, open: text.startsWith('Open'), day: inPune().day }); };
    set(); const id = setInterval(set, 60000); return () => clearInterval(id);
  }, []);
  return now;
}

/** A short line such as "Open now, until 8:30 pm", with a coloured dot. */
export function Status({ className = '', live = false }: { className?: string; live?: boolean }) {
  const now = useStatus();
  return <p className={`status ${className}`} role={live ? 'status' : undefined} data-open={now ? now.open : undefined}>{now?.text ?? 'Open seven days a week'}</p>;
}

export default function Hours() {
  const now = useStatus();
  return (
    <div className="hours">
      <table>
        <caption className="sr">Opening hours</caption>
        <tbody>
          {hoursRows.map((r) => (
            <tr key={r.label} className={now && r.days.includes(now.day) ? 'today' : ''}>
              <th scope="row">{r.label}</th>
              <td>{r.times.map((t) => <span key={t}>{t}</span>)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Status live />
    </div>
  );
}
