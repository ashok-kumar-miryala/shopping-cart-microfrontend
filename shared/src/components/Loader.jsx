import React from 'react';

/**
 * Loader Component
 *
 * Generic loading indicator.
 * Benefits:
 * - Consistent loading UI
 * - Customizable (size, type)
 * - Used by all modules
 * - Better UX than nothing
 *
 * Why shared?
 * - All modules need loading states
 * - Consistent design
 * - Single implementation
 */

const Loader = ({ size = 'medium', fullPage = false, message = 'Loading...' }) => {
  const sizeMap = {
    small: '20px',
    medium: '40px',
    large: '60px',
  };

  const loaderStyles = {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '15px',
    ...(fullPage && {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      zIndex: 9999,
    }),
  };

  const spinnerStyles = {
    width: sizeMap[size],
    height: sizeMap[size],
    border: '4px solid #f3f3f3',
    borderTop: '4px solid #3498db',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  };

  return (
    <div style={loaderStyles}>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
      <div style={spinnerStyles} />
      {message && <p style={{ margin: 0, color: '#666' }}>{message}</p>}
    </div>
  );
};

export default Loader;

/**
 * Skeleton Loader
 *
 * Placeholder while content loads
 */
export const SkeletonLoader = ({ width = '100%', height = '20px', count = 3 }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {Array(count)
        .fill(null)
        .map((_, i) => (
          <div
            key={i}
            style={{
              width,
              height,
              backgroundColor: '#e0e0e0',
              borderRadius: '4px',
              animation: 'pulse 1.5s ease-in-out infinite',
            }}
          >
            <style>{`
              @keyframes pulse {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.5; }
              }
            `}</style>
          </div>
        ))}
    </div>
  );
};
