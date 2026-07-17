import React, { useEffect, useState } from 'react';
import { getPaymentDetailsByOrder } from '../services/paymentService';
import { getUserOrders } from '../services/orderService';

const PaymentHistoryPage = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const ordersRes = await getUserOrders();
        const orders = ordersRes.data;

        // Fetch payment details for each order in parallel
        const promises = orders.map(async (order) => {
          try {
            const payRes = await getPaymentDetailsByOrder(order.id);
            return payRes.data;
          } catch (e) {
            // If payment record not found, return fallback info based on order
            return {
              orderId: order.id,
              orderNumber: order.orderNumber,
              amount: order.finalAmount,
              currency: 'INR',
              paymentStatus: order.paymentStatus,
              gatewayName: 'CASH ON DELIVERY (COD)',
              transactionId: 'N/A',
            };
          }
        });

        const payDetails = await Promise.all(promises);
        setPayments(payDetails);
      } catch (err) {}
      setLoading(false);
    };

    fetchPayments();
  }, []);

  if (loading) return <div className="admin-loading"><div className="loading-spinner" /><p>Loading Transactions...</p></div>;

  return (
    <div className="payment-history-page container-layout" style={{ padding: '2rem 1rem' }}>
      <div className="page-header" style={{ marginBottom: '2rem' }}>
        <h1 className="page-title">Transaction & Payment History</h1>
        <p className="page-subtitle">Logs of all checkout payments, refunds, and receipts</p>
      </div>

      <div className="admin-table-wrapper glassmorphism-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order Number</th>
              <th>Transaction Reference</th>
              <th>Gateway</th>
              <th>Currency</th>
              <th>Amount Paid</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 ? (
              <tr><td colSpan={6} className="table-empty">No transactions found.</td></tr>
            ) : (
              payments.map((pay, idx) => (
                <tr key={idx}>
                  <td style={{ fontWeight: 'bold' }}>#{pay.orderNumber}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{pay.transactionId}</td>
                  <td>{pay.gatewayName}</td>
                  <td>{pay.currency}</td>
                  <td style={{ fontWeight: 'bold', color: '#f8fafc' }}>₹{(parseFloat(pay.amount) * 83).toFixed(2)}</td>
                  <td>
                    <span className={`status-badge status-${pay.paymentStatus.toLowerCase()}`}>
                      {pay.paymentStatus}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PaymentHistoryPage;
