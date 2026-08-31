import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { IconLogout, IconHome, IconUsers, IconUser, IconMenu, IconX } from '@tabler/icons-react';
import { useAuth } from '../context/AuthContext.jsx';
import ThemeToggle from './ThemeToggle.jsx';

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const links = [
    { to: '/', label: 'Feed', icon: <IconHome size={20} />, match: pathname === '/' },
    { to: '/people', label: 'People', icon: <IconUsers size={20} />, match: pathname.startsWith('/people') },
    user && { to: `/user/${user._id}`, label: 'Profile', icon: <IconUser size={20} />, match: pathname.startsWith('/user') },
  ].filter(Boolean);

  const railLinks = links.map((l) => (
    <Link key={l.to} to={l.to} className={`rail-link ${l.match ? 'active' : ''}`}>
      {l.icon} {l.label}
    </Link>
  ));

  return (
    <>
      <aside className="rail">
        <Link to="/" className="rail-brand">Wave</Link>
        <nav className="rail-nav" aria-label="Primary">{railLinks}</nav>
        <div className="rail-bottom">
          <ThemeToggle />
          {user && (
            <button className="rail-signout" onClick={() => { logout(); navigate('/'); }}>
              <IconLogout size={18} /> Sign out
            </button>
          )}
        </div>
      </aside>

      <div className="topbar">
        <Link to="/" className="brand">Wave</Link>
        <div className="nav-right">
          <ThemeToggle />
          <button
            className="icon-btn menu-btn"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <IconX size={20} /> : <IconMenu size={20} />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="mobile-nav" aria-label="Mobile" onClick={close}>
          {links.map((l) => <Link key={l.to} to={l.to}>{l.label}</Link>)}
          {user && (
            <button className="btn btn-danger btn-sm" onClick={() => { logout(); navigate('/'); }}>
              <IconLogout size={16} /> Sign out
            </button>
          )}
        </nav>
      )}
    </>
  );
}
