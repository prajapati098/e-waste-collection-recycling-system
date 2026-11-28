import { useState, useEffect } from 'react';
import { api } from '../api.js';

// Resident lists a new e-waste item (FR2) and sees the items they listed.
export default function ListItem() {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('phone');
  const [quantity, setQuantity] = useState(1);
  const [condition, setCondition] = useState('Working');
  const [description, setDescription] = useState('');
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  async function load() {
    try {
      setItems(await api('/items'));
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
      await api('/items', 'POST', { name, category, quantity, condition, description });
      setDone('Item listed! Now schedule a pickup from the My Pickups page.');
      setName('');
      setDescription('');
      setQuantity(1);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    if (!window.confirm('Delete this item?')) return;
    await api('/items/' + id, 'DELETE');
    load();
  }

  return (
    <div>
      <div className="card">
        <h2>List an e-waste item</h2>
        {error && <div className="error">{error}</div>}
        {done && <div className="success">{done}</div>}
        <form onSubmit={submit}>
          <label>Item name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Old Mobile Phone" required />
          <label>Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="phone">Phone</option>
            <option value="laptop">Laptop</option>
            <option value="battery">Battery</option>
            <option value="charger">Charger</option>
            <option value="other">Other</option>
          </select>
          <label>Quantity</label>
          <input type="number" min="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} required />
          <label>Condition</label>
          <select value={condition} onChange={(e) => setCondition(e.target.value)}>
            <option>Working</option>
            <option>Not working</option>
            <option>Damaged</option>
          </select>
          <label>Description</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows="3" />
          <button className="primary" type="submit">List this item</button>
        </form>
      </div>

      <div className="card">
        <h2>Listed items</h2>
        {items.length === 0 && <p className="muted">No items listed yet.</p>}
        {items.length > 0 && (
          <table>
            <thead>
              <tr><th>Item</th><th>Category</th><th>Qty</th><th>Condition</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{item.category}</td>
                  <td>{item.quantity}</td>
                  <td>{item.condition}</td>
                  <td><span className={'badge ' + item.status}>{item.status}</span></td>
                  <td>
                    <button className="small danger" onClick={() => remove(item.id)}>Delete</button>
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
