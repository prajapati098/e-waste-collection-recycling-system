import { useState, useEffect } from 'react';
import { api } from '../api.js';

// Collector: view open pickups and claim one (FR4), then mark it complete (FR5).
export default function Collector() {
  const [open, setOpen] = useState([]);
  const [mine, setMine] = useState([]);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  async function load() {
    try {
      setOpen(await api('/pickups?open=true'));
      const all = await api('/pickups');
      setMine(all.filter((p) => p.status === 'claimed' || p.status === 'completed'));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function claim(id) {
    setError('');
    setDone('');
    try {
      await api('/pickups/' + id + '/claim', 'POST');
      setDone('Pickup claimed! Collect it and then mark it complete.');
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function complete(id) {
    setError('');
    setDone('');
    try {
      await api('/pickups/' + id + '/complete', 'POST');
      setDone('Pickup marked complete. Thank you for recycling!');
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="card">
        <h2>Open pickups</h2>
        {error && <div className="error">{error}</div>}
        {done && <div className="success">{done}</div>}
        {open.length === 0 && <p className="muted">No open pickups right now.</p>}
        {open.length > 0 && (
          <table>
            <thead>
              <tr><th>Item</th><th>Resident</th><th>Date</th><th>Time</th><th></th></tr>
            </thead>
            <tbody>
              {open.map((p) => (
                <tr key={p.id}>
                  <td>{p.itemName}</td>
                  <td>{p.residentName}</td>
                  <td>{p.date}</td>
                  <td>{p.time}</td>
                  <td>
                    <button className="small" onClick={() => claim(p.id)}>Claim</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h2>My claimed pickups</h2>
        {mine.length === 0 && <p className="muted">You have not claimed any pickup yet.</p>}
        {mine.length > 0 && (
          <table>
            <thead>
              <tr><th>Item</th><th>Resident</th><th>Date</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {mine.map((p) => (
                <tr key={p.id}>
                  <td>{p.itemName}</td>
                  <td>{p.residentName}</td>
                  <td>{p.date}</td>
                  <td><span className={'badge ' + p.status}>{p.status}</span></td>
                  <td>
                    {p.status === 'claimed' && (
                      <button className="small" onClick={() => complete(p.id)}>Mark complete</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
