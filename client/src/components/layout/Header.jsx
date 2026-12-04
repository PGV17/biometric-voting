import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Button from '../ui/Button';
import './Header.css';

const Header = ({ 
  user, 
  onMenuClick, 
  onLogout, 
  sidebarCollapsed,
  onToggleSidebar,
  title 
}) => {
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const searchRef = useRef(null);
  const [showSearchResults, setShowSearchResults] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    // Implement search logic here
    console.log('Search:', searchQuery);
    setShowSearchResults(false);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearchResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const pageTitles = {
    '/vote': 'Dashboard',
    '/vote/elections': 'Elections',
    '/vote/elections/': 'Election Details',
    '/vote/profile': 'Profile',
    '/admin/dashboard': 'Dashboard',
    '/admin/elections': 'Elections',
    '/admin/voters': 'Voters',
    '/admin/audit-logs': 'Audit Logs',
    '/login': 'Login',
    '/register': 'Register',
    '/admin/login': 'Admin Login',
  };

  const currentTitle = title || pageTitles[location.pathname] || 'Biometric Voting';

  return (
    <header className="header" role="banner">
      <div className="header__left">
        <button
          className="header__menu-btn"
          onClick={onMenuClick}
          aria-label="Toggle navigation menu"
          aria-expanded="false"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
        
        <button
          className="header__collapse-btn"
          onClick={onToggleSidebar}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {sidebarCollapsed ? (
              <polyline points="9 18 15 12 9 6"></polyline>
            ) : (
              <polyline points="15 18 9 12 15 6"></polyline>
            )}
          </svg>
        </button>
      </div>

      <div className="header__center">
        <h1 className="header__title">{currentTitle}</h1>
      </div>

      <div className="header__right">
        {/* Search */}
        <div className="header__search" ref={searchRef}>
          <label htmlFor="global-search" className="visually-hidden">Search</label>
          <svg className="header__search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            id="global-search"
            type="search"
            className="header__search-input"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSearchResults(e.target.value.length > 0);
            }}
            onFocus={() => setShowSearchResults(searchQuery.length > 0)}
            onBlur={() => setTimeout(() => setShowSearchResults(false), 200)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch(e)}
            autoComplete="off"
            aria-autocomplete="list"
            aria-controls="search-results"
            aria-expanded={showSearchResults && searchQuery.length > 0}
          />
          {showSearchResults && searchQuery && (
            <div id="search-results" className="header__search-results" role="listbox">
              <div className="header__search-result" role="option">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <span>Search for "{searchQuery}"</span>
              </div>
            </div>
          )}
        </div>

        {/* User menu */}
        <div className="header__user">
          <button
            className="header__user-btn"
            aria-label="User menu"
            aria-expanded="false"
            aria-haspopup="true"
          >
            <div className="header__user-avatar" aria-hidden="true">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <span className="header__user-name">{user?.name}</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <polyline points="18 15 12 9 6 15"></polyline>
            </svg>
          </button>
          
          <div className="header__user-dropdown" role="menu">
            <div className="header__user-info">
              <div className="header__user-avatar" aria-hidden="true">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div>
                <p className="header__dropdown-name">{user?.name}</p>
                <p className="header__dropdown-role">{user?.role === 'admin' ? 'Administrator' : 'Voter'}</p>
              </div>
            </div>
            <div className="header__dropdown-divider" role="separator" />
            <button className="header__dropdown-item" role="menuitem">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="12" r="3"></circle>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
              </svg>
              Settings
            </button>
            <button className="header__dropdown-item header__dropdown-item--danger" role="menuitem" onClick={onLogout}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
              Log out
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;