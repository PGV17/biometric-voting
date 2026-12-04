import React from 'react';
import { NavLink } from 'react-router-dom';
import './Sidebar.css';

export const SidebarItem = ({ item, isActive, collapsed }) => {
  return (
    <li className="sidebar__list-item">
      <NavLink
        to={item.href}
        className={`sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}
        aria-current={isActive ? 'page' : undefined}
        title={collapsed ? item.label : undefined}
      >
        <span className="sidebar__link-icon" aria-hidden="true">{item.icon}</span>
        {!collapsed && <span className="sidebar__link-label">{item.label}</span>}
        {isActive && !collapsed && <span className="sidebar__link-indicator" aria-hidden="true" />}
      </NavLink>
    </li>
  );
};

export const SidebarGroup = ({ title, children, collapsed }) => {
  if (collapsed) return <>{children}</>;
  
  return (
    <>
      <li className="sidebar__group-title">{title}</li>
      {children}
    </>
  );
};

export const SidebarCollapseBtn = ({ collapsed, onToggle }) => {
  return (
    <button
      className={`sidebar__collapse-btn ${collapsed ? 'sidebar__collapse-btn--collapsed' : ''}`}
      onClick={onToggle}
      aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      aria-expanded={!collapsed}
    >
      <span className="sidebar__collapse-icon" aria-hidden="true">
        {collapsed ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        )}
      </span>
      {!collapsed && <span className="sidebar__collapse-label">Collapse</span>}
    </button>
  );
};