import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getOrderTracking } from '../services/orderService';
import TrackingTimeline from '../components/TrackingTimeline';

const DeliveryTrackingPage = () => {
  const { orderId } = useParams();
  const [tracking, setTracking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getOrderTracking(orderId)
      .then((res) => setTracking(res.data))
      .catch((err) => setError('Failed to retrieve order tracking timeline.'))
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) return <div className="admin-loading"><div className="loading-spinner" /><p>Retrieving Status...</p></div>;
  if (error) return <div className="admin-error">{error}</div>;

  return (
    <div className="delivery-tracking-page container-layout" style={{ maxWidth: '800px', margin: '2rem auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to={`/orders/${orderId}`} className="btn-secondary">
          ← Back to Order
        </Link>
      </div>

      {tracking && <TrackingTimeline tracking={tracking} />}
    </div>
  );
};

export default DeliveryTrackingPage;
