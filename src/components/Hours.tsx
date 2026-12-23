import { useEffect, useState } from 'react';
import { inPune, status } from '../lib/hours';

export default function Hours() {
  // Filled in after load, because the prerendered page cannot know the current time.
  const [now, setNow] = useState<{ text: string; sunday: boolean }>();
  useEffect(() => { const set = () => setNow({ text: status(), sunday: inPune().day === 'Sunday' }); set(); const id = setInterval(set, 60000); return () => clearInterval(id); }, []);
  return (
    <div className="hours">
      <table>
        <caption className="sr">Opening hours</caption>
        <tbody>
          <tr className={now && !now.sunday ? 'today' : ''}><th scope="row">Monday to Saturday</th><td>9:30 am to 8:30 pm</td></tr>
          <tr className={now?.sunday ? 'today' : ''}><th scope="row">Sunday</th><td>11:30 am to 12:30 pm<br />5:30 pm to 6:30 pm</td></tr>
        </tbody>
      </table>
      <p className="now" role="status">{now?.text ?? '\u00a0'}</p>
    </div>
  );
}
