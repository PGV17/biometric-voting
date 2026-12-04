import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { SidebarItem, SidebarGroup, SidebarCollapseBtn } from './SidebarItems';
import './Sidebar.css';

const navigation = [
  {
    id: 'voter',
    label: 'Voter Dashboard',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
        <circle cx="12" cy="7" r="4"></circle>
      </svg>
    ),
    href: '/vote',
    roles: ['voter'],
  },
  {
    id: 'elections',
    label: 'Elections',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
        <line x1="16" y1="2" x2="16" y2="6"></line>
        <line x1="8" y1="2" x2="8" y2="6"></line>
        <line x1="3" y1="10" x2="21" y2="10"></line>
      </svg>
    ),
    href: '/vote/elections',
    roles: ['voter'],
  },
  {
    id: 'profile',
    label: 'Profile',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
        <circle cx="12" cy="7" r="4"></circle>
      </svg>
    ),
    href: '/vote/profile',
    roles: ['voter'],
  },
];

const adminNavigation = [
  {
    id: 'admin-dashboard',
    label: 'Dashboard',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7"></rect>
        <rect x="14" y="3" width="7" height="7"></rect>
        <rect x="3" y="14" width="7" height="7"></rect>
        <rect x="14" y="14" width="7" height="7"></rect>
      </svg>
    ),
    href: '/admin/dashboard',
    roles: ['admin'],
  },
  {
    id: 'admin-elections',
    label: 'Elections',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
        <line x1="16" y1="2" x2="16" y2="6"></line>
        <line x1="8" y1="2" x2="8" y2="6"></line>
        <line x1="3" y1="10" x2="21" y2="10"></line>
      </svg>
    ),
    href: '/admin/elections',
    roles: ['admin'],
  },
  {
    id: 'admin-voters',
    label: 'Voters',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
        <circle cx="9" cy="7" r="4"></circle>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
      </svg>
    ),
    href: '/admin/voters',
    roles: ['admin'],
  },
  {
    id: 'admin-audit',
    label: 'Audit Logs',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
        <polyline points="14 2 14 8 20 8"></polyline>
        <line x1="16" y1="13" x2="8" y2="13"></line>
        <line x1="16" y1="17" x2="8" y2="17"></line>
        <polyline points="10 9 9 9 8 9"></polyline>
      </svg>
    ),
    href: '/admin/audit-logs',
    roles: ['admin'],
  },
];

const userMenuItems = [
  {
    id: 'settings',
    label: 'Settings',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3"></circle>
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
      </svg>
    ),
    onClick: () => {}, // Placeholder
  },
  {
    id: 'logout',
    label: 'Log out',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
        <polyline points="16 17 21 12 16 7"></polyline>
        <line x1="21" y1="12" x2="9" y2="12"></line>
      </svg>
    ),
    variant: 'danger',
  },
];

const Sidebar = ({ user, onLogout, collapsed = false, onToggleCollapse }) => {
  const location = useLocation();
  const isAdmin = user?.role === 'admin';
  const navItems = isAdmin ? adminNavigation : navigation;

  return (
    <aside
      className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''}`}
      role="navigation"
      aria-label="Main navigation"
    >
      {/* Logo */}
      <div className="sidebar__header">
        {!collapsed && (
          <NavLink to={isAdmin ? '/admin/dashboard' : '/vote'} className="sidebar__logo">
            <span className="sidebar__logo-icon" aria-hidden="true">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              </svg>
            </span>
            <span className="sidebar__logo-text">Biometric Voting</span>
          </NavLink>
        )}
        {collapsed && (
          <NavLink to={isAdmin ? '/admin/dashboard' : '/vote'} className="sidebar__logo sidebar__logo--collapsed" aria-label="Biometric Voting">
            <span className="sidebar__logo-icon" aria-hidden="true">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              </svg>
            </span>
          </NavLink>
        )}
      </div>

      {/* Navigation */}
      <nav className="sidebar__nav" aria-label={isAdmin ? 'Admin navigation' : 'Voter navigation'}>
        <ul className="sidebar__list" role="list">
          {navItems.map((item) => (
            <SidebarItem
              key={item.id}
              item={item}
              isActive={location.pathname === item.href || location.pathname.startsWith(item.href + '/')}
              collapsed={collapsed}
            />
          ))}
        </ul>
      </nav>

      {/* Collapse button */}
      <SidebarCollapseBtn
        collapsed={collapsed}
        onToggle={onToggleCollapse}
      />

      {/* User section */}
      <div className="sidebar__user">
        {!collapsed && user && (
          <div className="sidebar__user-info">
            <div className="sidebar__user-avatar" aria-hidden="true">
              {user.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="sidebar__user-details">
              <p className="sidebar__user-name">{user.name}</p>
              <p className="sidebar__user-role">{user.role === 'admin' ? 'Administrator' : 'Voter'}</p>
            </div>
          </div>
        )}
        <div className="sidebar__user-actions">
          {userMenuItems.map((item) => (
            <button
              key={item.id}
              className={`sidebar__action ${item.variant || ''}`}
              onClick={item.onClick || (item.id === 'logout' ? onLogout : undefined)}
              disabled={item.disabled}
            >
              <span className="sidebar__action-icon" aria-hidden="true">{item.icon}</span>
              {!collapsed && <span className="sidebar__action-label">{item.label}</span>}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;