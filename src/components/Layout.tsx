import { NavLink, Outlet } from 'react-router';
import {
  IconDiamond, IconFlag, IconFlask, IconLayoutDashboard, IconMask, IconServer, IconSwords, IconUsers,
  type Icon,
} from '@tabler/icons-react';
import { useAuth } from '../auth';
import { ThemeSwitch } from './ThemeSwitch';

interface NavEntry {
  to: string;
  label: string;
  icon: Icon;
  soon?: boolean;
}

// Pages marked `soon` show a placeholder until they're built.
const NAV: NavEntry[] = [
  { to: '/', label: 'Overview', icon: IconLayoutDashboard },
  { to: '/players', label: 'Players', icon: IconUsers },
  { to: '/matches', label: 'Matches', icon: IconSwords },
  { to: '/heroes', label: 'Heroes', icon: IconMask },
  { to: '/builds', label: 'Builds', icon: IconFlask },
  { to: '/flagged', label: 'Flagged', icon: IconFlag, soon: true },
  { to: '/servers', label: 'Servers', icon: IconServer, soon: true },
];

export function Layout() {
  const { profile, logout } = useAuth();

  return (
    <div className="shell">
      <nav className="sidebar" aria-label="Main">
        <div className="brand">
          <span className="brand-mark"><IconDiamond size={17} aria-hidden /></span>
          Backoffice
        </div>
        {NAV.map(({ to, label, icon: NavIcon, soon }) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
            <NavIcon size={18} aria-hidden />
            {label}
            {soon && <span className="nav-soon">soon</span>}
          </NavLink>
        ))}
        <div className="sidebar-footer">
          <span className="logged-in">Logged in as <strong>{profile?.username}</strong></span>
          <ThemeSwitch />
          <button type="button" onClick={() => void logout()}>Log out</button>
        </div>
      </nav>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
