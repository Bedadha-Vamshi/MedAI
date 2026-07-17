import React from 'react';

const TrackingTimeline = ({ tracking }) => {
  const { currentStatus, estimatedDelivery, timeline } = tracking;

  return (
    <div className="tracking-timeline-card glassmorphism-card">
      <div className="timeline-header">
        <div>
          <h3>Delivery Status</h3>
          <p className="order-no">Order #{tracking.orderNumber}</p>
        </div>
        {estimatedDelivery && (
          <div className="est-delivery">
            <span className="label">Estimated Delivery</span>
            <span className="date">{new Date(estimatedDelivery).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
          </div>
        )}
      </div>

      <div className="timeline-steps">
        {timeline.map((step, idx) => {
          const isCompleted = step.completed;
          const isCurrent = step.current;

          return (
            <div
              key={step.status}
              className={`timeline-step ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}
            >
              <div className="step-indicator">
                <div className="step-dot">
                  {isCompleted && !isCurrent ? '✓' : ''}
                </div>
                {idx < timeline.length - 1 && <div className="step-line" />}
              </div>
              <div className="step-details">
                <h4 className="step-label">{step.label}</h4>
                <p className="step-desc">{step.description}</p>
                {step.timestamp && (
                  <span className="step-time">
                    {new Date(step.timestamp).toLocaleString(undefined, { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' })}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TrackingTimeline;
