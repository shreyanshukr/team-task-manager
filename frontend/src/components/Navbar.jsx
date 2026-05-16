import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, FolderKanban, LogOut, Menu, X, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const navLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/projects',  label: 'Projects',  icon: FolderKanban },
  ];

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      height: '70px',
      background: 'rgba(10,10,20,0.85)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255,255,255,0.07)',
      display: 'flex', alignItems: 'center',
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
        {/* Logo */}
        <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
          <div style={{
            width: 32, height: 32, borderRadius: '8px',
            background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Zap size={18} color="#fff" />
          </div>
          <span style={{ fontWeight: 800, fontSize: '1.15rem', color: '#f1f0ff' }}>TaskFlow</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {navLinks.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.4rem',
                padding: '0.45rem 0.9rem',
                borderRadius: '8px',
                fontSize: '0.9rem', fontWeight: 600,
                textDecoration: 'none',
                transition: 'all 0.2s',
                color: isActive(to) ? '#f1f0ff' : '#a09ec0',
                background: isActive(to) ? 'rgba(124,58,237,0.2)' : 'transparent',
              }}
            >
              <Icon size={16} />
              {label}
            </Link>
          ))}
        </div>

        {/* User + Logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {user && (
            <div className="hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <div
                className="avatar avatar-md"
                style={{ background: user.avatarColor, color: '#fff' }}
              >
                {user.initials || user.name?.slice(0,2).toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f1f0ff', lineHeight: 1.2 }}>{user.name}</div>
                <div style={{ fontSize: '0.72rem', color: '#635f80' }}>{user.email}</div>
              </div>
            </div>
          )}
          <button
            id="navbar-logout-btn"
            className="btn btn-ghost btn-sm hide-mobile"
            onClick={handleLogout}
            style={{ color: '#ef4444' }}
          >
            <LogOut size={16} /> Logout
          </button>

          {/* Mobile hamburger */}
          <button
            className="btn btn-ghost btn-icon show-mobile-flex"
            style={{ display: 'none' }}
            onClick={() => setMobileOpen(!mobileOpen)}
            id="navbar-mobile-menu-btn"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div style={{
          position: 'absolute', top: '70px', left: 0, right: 0,
          background: 'rgba(10,10,20,0.97)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
          padding: '1rem',
          display: 'flex', flexDirection: 'column', gap: '0.5rem',
        }}>
          {navLinks.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                padding: '0.75rem 1rem', borderRadius: '8px',
                color: isActive(to) ? '#f1f0ff' : '#a09ec0',
                background: isActive(to) ? 'rgba(124,58,237,0.2)' : 'transparent',
                fontWeight: 600, textDecoration: 'none',
              }}
            >
              <Icon size={18} />{label}
            </Link>
          ))}
          <button
            className="btn btn-danger w-full mt-2"
            onClick={handleLogout}
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      )}
    </nav>
  );
}
