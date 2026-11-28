import { useState } from 'react';
import { api, saveLogin } from '../api.js';

// Login and Register on one page (FR1).
export default function Auth({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('resident');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    setDone('');
    try {
      if (mode === 'register') {
        await api('/auth/register', 'POST', { name, email, password, role, phone, address });
        setDone('Account created! Now please log in.');
        setMode('login');
      } else {
        const data = await api('/auth/login', 'POST', { email, password });
        saveLogin(data.token, data.user);
        onLogin(data.user);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="card">
      <h2>{mode === 'login' ? 'Login' : 'Register'}</h2>
      <p className="muted">
        Demo accounts — Resident: resident@example.com / resident123 · Collector:
        collector@example.com / collector123 · Admin: admin@ewaste.in / admin123
      </p>
      {error && <div className="error">{error}</div>}
      {done && <div className="success">{done}</div>}
      <form onSubmit={submit}>
        {mode === 'register' && (
          <>
            <label>Full name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </>
        )}
        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {mode === 'register' && (
          <>
            <label>I am a</label>
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="resident">Resident — I want my e-waste collected</option>
              <option value="collector">Collector — I collect e-waste</option>
              <option value="admin">Admin — I manage the system</option>
            </select>
            <label>Phone</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} />
            <label>Address</label>
            <input value={address} onChange={(e) => setAddress(e.target.value)} />
          </>
        )}
        <button className="primary" type="submit">
          {mode === 'login' ? 'Login' : 'Create account'}
        </button>
      </form>
      <p>
        {mode === 'login' ? (
          <>
            New here?{' '}
            <a href="#" onClick={(e) => { e.preventDefault(); setMode('register'); }}>
              Create an account
            </a>
          </>
        ) : (
          <>
            Already have an account?{' '}
            <a href="#" onClick={(e) => { e.preventDefault(); setMode('login'); }}>
              Login
            </a>
          </>
        )}
      </p>
    </div>
  );
}
