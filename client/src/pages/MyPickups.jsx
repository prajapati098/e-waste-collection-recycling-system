import { useState, useEffect } from 'react';
import { api } from '../api.js';

// Resident: schedule a pickup for a listed item (FR3) and track its status.
export default function MyPickups() {
  const [items, setItems] = useState([]);
  const [pickups, setPickups] = useState([]);
  const [itemId, setItemId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('10:00');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  async function load() {
    try {
      setItems((await api('/items')).filter((i) => i.status === 'listed'));
      setPickups(await api('/pickups'));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setDone('');
    try {
      await api('/pickups', 'POST', { itemId, date, time });
      setDone('Pickup scheduled! A collector will claim it soon.');
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="card">
        <h2>Schedule a pickup</h2>
        {error && <div className="error">{error}</div>}
        {done && <div className="success">{done}</div>}
        <form onSubmit={submit}>
          <label>Item</label>
          <select value={itemId} onChange={(e) => setItemId(e.target.value)} required>
            <option value="">— Choose an item —</option>
            {items.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} (Qty {item.quantity})
              </option>
            ))}
          </select>
          <label>Pickup date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          <label>Pickup time</label>
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
          <button className="primary" type="submit">Schedule pickup</button>
        </form>
      </div>

      <div className="card">
        <h2>My pickups</h2>
        {pickups.length === 0 && <p className="muted">No pickups scheduled yet.</p>}
        {pickups.length > 0 && (
          <table>
            <thead>
              <tr><th>Item</th><th>Date</th><th>Time</th><th>Collector</th><th>Status</th></tr>
            </thead>
            <tbody>
              {pickups.map((p) => (
                <tr key={p.id}>
                  <td>{p.itemName}</td>
                  <td>{p.date}</td>
                  <td>{p.time}</td>
                  <td>{p.collectorName || '—'}</td>
                  <td><span className={'badge ' + p.status}>{p.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
