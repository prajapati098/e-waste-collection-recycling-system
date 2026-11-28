import { useState } from 'react';
import { loadUser, logout } from './api.js';
import Home from './pages/Home.jsx';
import Auth from './pages/Auth.jsx';
import ListItem from './pages/ListItem.jsx';
import MyPickups from './pages/MyPickups.jsx';
import Collector from './pages/Collector.jsx';
import Admin from './pages/Admin.jsx';

// Simple page switching with state (no extra router package needed).
export default function App() {
  const [user, setUser] = useState(loadUser());
  const [page, setPage] = useState('home');

  function handleLogin(loggedInUser) {
    setUser(loggedInUser);
    setPage('home');
  }

  function handleLogout() {
    logout();
    setUser(null);
    setPage('home');
  }

  // Menu items depend on the logged-in user's role.
  const menu = [{ id: 'home', label: 'Home' }];
  if (!user) menu.push({ id: 'auth', label: 'Login / Register' });
  if (user && user.role === 'resident') {
    menu.push({ id: 'list', label: 'List Item' });
    menu.push({ id: 'mypickups', label: 'My Pickups' });
  }
  if (user && user.role === 'collector') {
    menu.push({ id: 'collector', label: 'Collector Dashboard' });
  }
  if (user && user.role === 'admin') {
    menu.push({ id: 'admin', label: 'Admin Dashboard' });
  }

  return (
    <div>
      <header className="header">
        <h1>♻️ E-Waste Collection &amp; Recycling</h1>
        <nav className="nav">
          {menu.map((m) => (
            <button
              key={m.id}
              className={page === m.id ? 'active' : ''}
              onClick={() => setPage(m.id)}
            >
              {m.label}
            </button>
          ))}
          {user && (
            <button onClick={handleLogout}>
              Logout ({user.name})
            </button>
          )}
        </nav>
      </header>

      <div className="container">
        {page === 'home' && <Home user={user} go={setPage} />}
        {page === 'auth' && <Auth onLogin={handleLogin} />}
        {page === 'list' && <ListItem user={user} />}
        {page === 'mypickups' && <MyPickups user={user} />}
        {page === 'collector' && <Collector user={user} />}
        {page === 'admin' && <Admin user={user} />}
      </div>
    </div>
  );
}
