import { useState, useEffect } from 'react';
import { api } from '../api.js';

// Admin dashboard (FR6): all pickups and total quantities.
export default function Admin() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/stats')
      .then(setStats)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="card"><div className="error">{error}</div></div>;
  if (!stats) return <div className="card"><p>Loading…</p></div>;

  return (
    <div>
      <div className="card">
        <h2>Admin Dashboard</h2>
        <div className="stats">
          <div className="stat"><b>{stats.totalUsers}</b>Users</div>
          <div className="stat"><b>{stats.totalItems}</b>Items listed</div>
          <div className="stat"><b>{stats.totalQuantity}</b>Total quantity</div>
          <div className="stat"><b>{stats.totalPickups}</b>Pickups</div>
          <div className="stat"><b>{stats.scheduled}</b>Scheduled</div>
          <div className="stat"><b>{stats.claimed}</b>Claimed</div>
          <div className="stat"><b>{stats.completed}</b>Completed</div>
        </div>
      </div>

      <div className="card">
        <h2>All pickups</h2>
        {stats.pickups.length === 0 && <p className="muted">No pickups yet.</p>}
        {stats.pickups.length > 0 && (
          <table>
            <thead>
              <tr><th>Item</th><th>Resident</th><th>Collector</th><th>Date</th><th>Status</th></tr>
            </thead>
            <tbody>
              {stats.pickups.map((p) => (
                <tr key={p.id}>
                  <td>{p.itemName}</td>
                  <td>{p.residentName}</td>
                  <td>{p.collectorName || '—'}</td>
                  <td>{p.date} {p.time}</td>
                  <td><span className={'badge ' + p.status}>{p.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h2>All items</h2>
        {stats.items.length === 0 && <p className="muted">No items yet.</p>}
        {stats.items.length > 0 && (
          <table>
            <thead>
              <tr><th>Item</th><th>Category</th><th>Qty</th><th>Listed by</th><th>Status</th></tr>
            </thead>
            <tbody>
              {stats.items.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{item.category}</td>
                  <td>{item.quantity}</td>
                  <td>{item.listedByName}</td>
                  <td><span className={'badge ' + item.status}>{item.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
