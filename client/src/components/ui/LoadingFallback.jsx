import React from 'react';
import './LoadingFallback.css';

export const LoadingFallback = ({ message = 'Loading...', size = 'md' }) => {
  const sizeClasses = {
    sm: 'loading-fallback--sm',
    md: 'loading-fallback--md',
    lg: 'loading-fallback--lg',
  };

  return (
    <div className={`loading-fallback ${sizeClasses[size]}`} role="status" aria-label={message}>
      <div className="loading-fallback__spinner" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="31.4 31.4"
          >
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0 12 12"
              to="360 12 12"
              dur="1s"
              repeatCount="indefinite"
            />
          </svg>
        </div>
      <p className="loading-fallback__text">{message}</p>
    </div>
  );
};

export default LoadingFallback;