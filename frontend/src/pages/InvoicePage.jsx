import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getOrderInvoice } from '../services/orderService';
import InvoiceViewer from '../components/InvoiceViewer';

const InvoicePage = () => {
  const { orderId } = useParams();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getOrderInvoice(orderId)
      .then((res) => setInvoice(res.data))
      .catch((err) => setError('Failed to retrieve invoice details.'))
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) return <div className="admin-loading"><div className="loading-spinner" /><p>Generating Invoice...</p></div>;
  if (error) return <div className="admin-error">{error}</div>;

  return (
    <div className="invoice-page container-layout">
      <div className="no-print" style={{ padding: '1rem 0' }}>
        <Link to={`/orders/${orderId}`} className="btn-secondary">
          ← Back to Order #{invoice?.orderNumber}
        </Link>
      </div>
      {invoice && <InvoiceViewer invoice={invoice} />}
    </div>
  );
};

export default InvoicePage;
