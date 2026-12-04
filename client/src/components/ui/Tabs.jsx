import React, { useRef, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import './Tabs.css';

const Tabs = ({
  tabs,
  activeTab,
  onChange,
  variant = 'line',
  fullWidth = false,
  className = '',
  'aria-label': ariaLabel,
  ...props
}) => {
  const tabsRef = useRef(null);
  const indicatorRef = useRef(null);
  const [indicatorStyle, setIndicatorStyle] = useState({});

  const updateIndicator = () => {
    if (!tabsRef.current || !indicatorRef.current || variant !== 'line') return;
    
    const activeButton = tabsRef.current.querySelector('[data-active="true"]');
    if (activeButton) {
      const { offsetLeft, offsetWidth } = activeButton;
      indicatorRef.current.style.transform = `translateX(${offsetLeft}px)`;
      indicatorRef.current.style.width = `${offsetWidth}px`;
    }
  };

  useEffect(() => {
    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [activeTab, tabs, variant]);

  const handleKeyDown = (e, index) => {
    let newIndex = index;
    const tabCount = tabs.length;

    switch (e.key) {
      case 'ArrowRight':
        e.preventDefault();
        newIndex = (index + 1) % tabCount;
        break;
      case 'ArrowLeft':
        e.preventDefault();
        newIndex = (index - 1 + tabCount) % tabCount;
        break;
      case 'Home':
        e.preventDefault();
        newIndex = 0;
        break;
      case 'End':
        e.preventDefault();
        newIndex = tabCount - 1;
        break;
      default:
        return;
    }

    const newTab = tabs[newIndex];
    if (!newTab.disabled) {
      onChange?.(newTab.id);
    }
  };

  return (
    <div className={`tabs tabs--${variant} ${fullWidth ? 'tabs--full-width' : ''} ${className}`} {...props}>
      <div
        ref={tabsRef}
        className="tabs__list"
        role="tablist"
        aria-label={ariaLabel}
      >
        {variant === 'line' && (
          <span
            ref={indicatorRef}
            className="tabs__indicator"
            aria-hidden="true"
          />
        )}
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            tabIndex={activeTab === tab.id ? 0 : -1}
            disabled={tab.disabled}
            className={`tabs__tab ${activeTab === tab.id ? 'tabs__tab--active' : ''} ${tab.disabled ? 'tabs__tab--disabled' : ''}`}
            onClick={() => !tab.disabled && onChange?.(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            data-active={activeTab === tab.id}
            data-disabled={tab.disabled}
          >
            {tab.icon && <span className="tabs__icon" aria-hidden="true">{tab.icon}</span>}
            <span className="tabs__label">{tab.label}</span>
            {tab.badge && (
              <span className="tabs__badge" aria-label={`${tab.badge} notifications`}>
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>
      <div
        id={`panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`tab-${activeTab}`}
        className="tabs__panel"
      >
        {tabs.find(t => t.id === activeTab)?.content}
      </div>
    </div>
  );
};

Tabs.propTypes = {
  tabs: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    content: PropTypes.node,
    icon: PropTypes.node,
    badge: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    disabled: PropTypes.bool,
  })).isRequired,
  activeTab: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  variant: PropTypes.oneOf(['line', 'pills', 'underline']),
  fullWidth: PropTypes.bool,
  className: PropTypes.string,
  'aria-label': PropTypes.string,
};

export default Tabs;