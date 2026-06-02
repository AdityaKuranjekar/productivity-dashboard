import { NavLink } from 'react-router-dom';
import { Plus, Pencil, Settings } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useData } from '../../lib/store';
import { getTodayDateString } from '../../lib/utils';

export function Navbar({ onAddClick, onSettingsClick }: { onAddClick: () => void; onSettingsClick: () => void }) {
  const { entries } = useData();
  const hasTodayEntry = entries.some(e => e.date === getTodayDateString());

  return (
    <nav className="navbar">
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <div className="nav-brand">ADITYA OS</div>
        <div className="nav-links">
          <NavLink to="/" className={({ isActive }) => cn('nav-link', isActive && 'active')}>
            Dashboard
          </NavLink>
          <NavLink to="/leetcode" className={({ isActive }) => cn('nav-link', isActive && 'active')}>
            Leetcode
          </NavLink>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <button className="btn-icon btn-ghost" onClick={onSettingsClick} title="Settings">
          <Settings size={18} />
        </button>
        <button className="btn btn-primary" onClick={onAddClick}>
          {hasTodayEntry ? <Pencil size={14} /> : <Plus size={14} />}
          {hasTodayEntry ? 'Edit Today' : 'Add Today'}
        </button>
      </div>
    </nav>
  );
}
