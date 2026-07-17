import React from 'react';

const StatsCard = ({ title, value, icon, color, trend, trendLabel, prefix = '', suffix = '' }) => {
  const isPositive = trend >= 0;

  return (
    <div className="admin-stat-card" style={{ '--accent': color }}>
      <div className="stat-card-header">
        <div className="stat-icon" style={{ background: `${color}22`, border: `1px solid ${color}44` }}>
          <span style={{ color }}>{icon}</span>
        </div>
        {trend !== undefined && (
          <span className={`stat-trend ${isPositive ? 'trend-up' : 'trend-down'}`}>
            {isPositive ? '▲' : '▼'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div className="stat-card-body">
        <div className="stat-value">
          {prefix}<span>{typeof value === 'number' ? value.toLocaleString() : value}</span>{suffix}
        </div>
        <div className="stat-label">{title}</div>
        {trendLabel && <div className="stat-trend-label">{trendLabel}</div>}
      </div>
    </div>
  );
};

export default StatsCard;
