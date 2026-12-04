import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import './Layout.css';

const Layout = ({ user, onLogout, title, children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Check if mobile
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setMounted(true);
    const checkMobile = () => setIsMobile(window.innerWidth <= 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (!isMobile) {
      setSidebarOpen(false);
    }
  }, [location.pathname, isMobile]);

  const toggleSidebar = () => {
    if (isMobile) {
      setSidebarOpen(!sidebarOpen);
    } else {
      setSidebarCollapsed(!sidebarCollapsed);
    }
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  // Public routes that don't need layout
  const publicRoutes = ['/login', '/register', '/admin/login'];
  const isPublicRoute = publicRoutes.some(route => location.pathname.startsWith(route));

  if (isPublicRoute || !mounted) {
    return children || <Outlet />;
  }

  return (
    <div className="layout">
      {/* Mobile sidebar backdrop */}
      {isMobile && sidebarOpen && (
        <div
          className="layout__backdrop"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <Sidebar
        user={user}
        onLogout={onLogout}
        collapsed={sidebarCollapsed}
        onToggleCollapse={toggleSidebar}
        className={isMobile && sidebarOpen ? 'sidebar--open' : ''}
      />

      {/* Header */}
      <Header
        user={user}
        onMenuClick={() => setSidebarOpen(true)}
        onLogout={onLogout}
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={toggleSidebar}
        title={title}
      />

      {/* Main content */}
      <main
        className={`layout__main ${sidebarCollapsed ? 'layout__main--collapsed' : ''}`}
        role="main"
        tabIndex={-1}
      >
        <div className="layout__container">
          {children || <Outlet />}
        </div>
      </main>

      {/* Skip link for accessibility */}
      <a href="#main-content" className="layout__skip-link">
        Skip to main content
      </a>
    </div>
  );
};

export default Layout;