import React from 'react';

const ChartCard = ({ title, subtitle, children, className = '' }) => (
  <div className={`admin-chart-card ${className}`}>
    <div className="chart-card-header">
      <div>
        <h3 className="chart-card-title">{title}</h3>
        {subtitle && <p className="chart-card-subtitle">{subtitle}</p>}
      </div>
    </div>
    <div className="chart-card-body">{children}</div>
  </div>
);

export default ChartCard;
