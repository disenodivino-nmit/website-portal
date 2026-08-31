import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { subscribeUnreadCount } from '../../services/notificationService';
import { ROLES } from '../../config/constants';

function NavItem({ to, icon, label, badge }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
      aria-current={({ isActive }) => isActive ? 'page' : undefined}
    >
      <span className="material-symbols-outlined text-[20px]">{icon}</span>
      <span className="flex-1">{label}</span>
      {badge > 0 && (
        <span
          className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold bg-primary text-on-primary"
          aria-label={`${badge} unread`}
        >
          {badge > 9 ? '9+' : badge}
        </span>
      )}
    </NavLink>
  );
}

export default function Sidebar() {
  const { user, memberData, role, signOut, isPresident, isPresidentOrHead } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const [signingOut, setSigningOut] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  // Subscribe to unread notifications
  useEffect(() => {
    if (!user) return;
    const unsub = subscribeUnreadCount(user.uid, setUnreadCount);
    return () => unsub();
  }, [user]);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      navigate('/login', { replace: true });
    } catch (e) {
      setSigningOut(false);
    }
  };

  const displayName = memberData?.displayName || user?.displayName || user?.email?.split('@')[0] || 'Member';
  const initials = displayName.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-4 py-6 border-b border-outline-variant/30">
        <NavLink to="/dashboard" className="logo-pill inline-flex" aria-label="Diseño Divino Portal">
          <span
            className="font-extrabold text-sm text-on-surface"
            style={{ fontFamily: 'Bricolage Grotesque' }}
          >
            Diseño <span className="text-primary">Divino</span>
          </span>
        </NavLink>
      </div>

      {/* User info */}
      <div className="px-4 py-4 border-b border-outline-variant/30">
        <div className="flex items-center gap-3">
          <div className="avatar w-9 h-9 text-sm">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-on-surface text-sm font-medium truncate">{displayName}</p>
            <p className="text-on-surface-variant text-xs truncate capitalize">
              {role === ROLES.PRESIDENT ? 'President' : role === ROLES.DOMAIN_HEAD ? 'Domain Head' : 'Member'}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Portal navigation">
        <NavItem to="/dashboard" icon="dashboard" label="Dashboard" />

        {isPresidentOrHead() && (
          <NavItem to="/dashboard/requests" icon="folder_open" label="Domains & Requests" />
        )}

        <NavItem to="/dashboard/members" icon="group" label="Members" />
        <NavItem to="/dashboard/todos" icon="check_circle" label="To-Do" />
        <NavItem to="/dashboard/events" icon="event" label="Events" />
        <NavItem
          to="/dashboard/notifications"
          icon="notifications"
          label="Notifications"
          badge={unreadCount}
        />
        <NavItem to="/dashboard/profile" icon="person" label="Profile" />
      </nav>

      {/* Sign Out */}
      <div className="px-3 py-4 border-t border-outline-variant/30">
        <button
          onClick={handleSignOut}
          disabled={signingOut}
          className="nav-item w-full text-error hover:bg-error-container/20 hover:text-error"
          aria-label="Sign out of portal"
        >
          <span className="material-symbols-outlined text-[20px]">logout</span>
          <span>{signingOut ? 'Signing out...' : 'Sign Out'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:flex flex-col fixed left-0 top-0 h-full w-64 z-30"
        style={{
          background: 'rgba(9, 15, 15, 0.95)',
          borderRight: '1px solid rgba(255,255,255,0.08)',
          backdropFilter: 'blur(20px)',
        }}
        aria-label="Sidebar"
      >
        <SidebarContent />
      </aside>

      {/* Mobile Header */}
      <header
        className="lg:hidden fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-4 py-3"
        style={{
          background: 'rgba(9, 15, 15, 0.95)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          backdropFilter: 'blur(20px)',
        }}
      >
        <NavLink to="/" className="logo-pill py-1.5 px-4">
          <span className="font-extrabold text-sm text-on-surface" style={{ fontFamily: 'Bricolage Grotesque' }}>
            Diseño <span className="text-primary">Divino</span>
          </span>
        </NavLink>
        <button
          onClick={() => setMobileOpen(v => !v)}
          className="w-10 h-10 rounded-xl flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          <span className="material-symbols-outlined">
            {mobileOpen ? 'close' : 'menu'}
          </span>
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside
            className="lg:hidden fixed left-0 top-0 h-full w-72 z-50"
            style={{
              background: 'rgba(9, 15, 15, 0.98)',
              borderRight: '1px solid rgba(255,255,255,0.1)',
              animation: 'slideInLeft 0.25s ease-out',
            }}
          >
            <SidebarContent />
          </aside>
        </>
      )}
    </>
  );
}
