import React from 'react';

const LoadingSkeleton = ({ type = 'card', count = 1 }) => {
  const skeletons = Array.from({ length: count });

  if (type === 'card') {
    return (
      <div className="skeleton-grid">
        {skeletons.map((_, idx) => (
          <div className="skeleton-card" key={idx}>
            <div className="skeleton-image pulse" />
            <div className="skeleton-title pulse" />
            <div className="skeleton-text pulse" />
            <div className="skeleton-button pulse" />
          </div>
        ))}
      </div>
    );
  }

  if (type === 'list') {
    return (
      <div className="skeleton-list">
        {skeletons.map((_, idx) => (
          <div className="skeleton-list-item pulse" key={idx} />
        ))}
      </div>
    );
  }

  if (type === 'table') {
    return (
      <div className="skeleton-table">
        <div className="skeleton-table-header pulse" />
        {skeletons.map((_, idx) => (
          <div className="skeleton-table-row pulse" key={idx} />
        ))}
      </div>
    );
  }

  return null;
};

export default LoadingSkeleton;
