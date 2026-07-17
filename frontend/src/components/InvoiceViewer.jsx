import React from 'react';

const InvoiceViewer = ({ invoice }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="invoice-container-wrapper">
      <div className="invoice-actions no-print">
        <button className="btn-primary" onClick={handlePrint}>
          🖨️ Print / Download PDF
        </button>
      </div>

      <div className="invoice-document glassmorphism-card print-invoice" id="printable-invoice">
        {/* Invoice Header */}
        <div className="invoice-header-row">
          <div className="invoice-brand">
            <h2>PharmaCare AI</h2>
            <p>Smart & Trusted Healthcare Partner</p>
          </div>
          <div className="invoice-meta-info" style={{ textAlign: 'right' }}>
            <h3>INVOICE</h3>
            <p className="inv-no"><strong>{invoice.invoiceNumber}</strong></p>
            <p className="inv-date">Date: {new Date(invoice.invoiceDate).toLocaleDateString()}</p>
          </div>
        </div>

        <hr className="divider" />

        {/* Customer & Order Details */}
        <div className="invoice-details-grid">
          <div>
            <h4>Billed To:</h4>
            <p className="cust-name"><strong>{invoice.customerName}</strong></p>
            <p>{invoice.customerEmail}</p>
            <p>{invoice.customerPhone}</p>
          </div>
          <div>
            <h4>Shipping Address:</h4>
            <p style={{ whiteSpace: 'pre-line' }}>{invoice.shippingAddress}</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <h4>Order Reference:</h4>
            <p>Order No: <strong>{invoice.orderNumber}</strong></p>
            <p>Payment: {invoice.paymentMethod}</p>
            <p>Status: {invoice.paymentStatus}</p>
          </div>
        </div>

        {/* Invoice Items Table */}
        <table className="invoice-items-table">
          <thead>
            <tr>
              <th>Item / Medicine</th>
              <th>Manufacturer</th>
              <th className="num">Unit Price</th>
              <th className="num">Discount</th>
              <th className="num">Qty</th>
              <th className="num">Total</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item, idx) => (
              <tr key={idx}>
                <td>
                  <strong>{item.medicineName}</strong>
                  {item.genericName && <span className="generic"> ({item.genericName})</span>}
                </td>
                <td>{item.manufacturer}</td>
                <td className="num">₹{(parseFloat(item.unitPrice) * 83).toFixed(2)}</td>
                <td className="num">{parseFloat(item.discount).toFixed(0)}%</td>
                <td className="num">{item.quantity}</td>
                <td className="num">₹{(parseFloat(item.subtotal) * 83).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Invoice Summary */}
        <div className="invoice-summary-row">
          <div className="inv-notes">
            <h4>Thank you for your purchase!</h4>
            <p>If you have any questions regarding this invoice, contact support@pharmacare.com.</p>
          </div>
          <div className="inv-totals">
            <div className="total-line">
              <span>Subtotal</span>
              <span>₹{(parseFloat(invoice.subtotal) * 83).toFixed(2)}</span>
            </div>
            {invoice.discount > 0 && (
              <div className="total-line discount">
                <span>Product Discounts</span>
                <span>-₹{(parseFloat(invoice.discount) * 83).toFixed(2)}</span>
              </div>
            )}
            {invoice.couponDiscount > 0 && (
              <div className="total-line discount">
                <span>Coupon ({invoice.couponCode})</span>
                <span>-₹{(parseFloat(invoice.couponDiscount) * 83).toFixed(2)}</span>
              </div>
            )}
            <div className="total-line">
              <span>Delivery Charge</span>
              <span>₹{(parseFloat(invoice.deliveryCharge) * 83).toFixed(2)}</span>
            </div>
            <div className="total-line gst">
              <span>GST (5% Included)</span>
              <span>₹{(parseFloat(invoice.gstAmount) * 83).toFixed(2)}</span>
            </div>
            <hr />
            <div className="total-line grand-total">
              <span>Grand Total</span>
              <span>₹{(parseFloat(invoice.grandTotal) * 83).toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceViewer;
