import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Ban, Package, Receipt, FileText, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import { getOrderById, cancelOrder } from '../services/orderService';
import { uploadPrescription } from '../services/prescriptionService';
import LoadingSpinner from '../components/LoadingSpinner';
import OrderTimeline from '../components/OrderTimeline';
import StatusBadge from '../components/StatusBadge';
import UploadCard from '../components/UploadCard';

const OrderDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [rxFile, setRxFile] = useState(null);
  const [rxUploading, setRxUploading] = useState(false);
  const [rxError, setRxError] = useState('');

  useEffect(() => {
    getOrderById(id)
      .then(res => setOrder(res.data))
      .catch(() => navigate('/orders'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    setActionLoading(true);
    try {
      const res = await cancelOrder(id);
      setOrder(res.data);
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to cancel order');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRxUpload = async () => {
    if (!rxFile) return;
    setRxUploading(true);
    setRxError('');
    try {
      await uploadPrescription(rxFile, order.id);
      const res = await getOrderById(id);
      setOrder(res.data);
      setRxFile(null);
    } catch (e) {
      setRxError(e.response?.data?.message || 'Upload failed. Please try again.');
    } finally {
      setRxUploading(false);
    }
  };

  if (loading) return <div className="py-20"><LoadingSpinner text="Loading order details..." /></div>;
  if (!order) return null;

  const canCancel = !['CANCELLED', 'SHIPPED', 'DELIVERED'].includes(order.orderStatus);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <Link to="/orders" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-brand-600 mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Orders
      </Link>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Order #{order.orderNumber}</h1>
          <p className="text-slate-500 font-medium">Placed on {new Date(order.createdAt).toLocaleString()}</p>
        </div>
        
        {canCancel && (
          <button 
            onClick={handleCancel}
            disabled={actionLoading}
            className="px-6 py-3 bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-xl flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <Ban className="w-5 h-5" /> Cancel Order
          </button>
        )}
      </div>

      <div className="premium-card rounded-3xl p-6 md:p-10 mb-8 overflow-x-auto shadow-sm">
        <OrderTimeline status={order.orderStatus} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          
          {/* Prescription Status Card */}
          {(order.orderStatus === 'AWAITING_PRESCRIPTION' || order.orderStatus === 'PRESCRIPTION_PENDING' || order.prescriptionId) && (
            <div className={`premium-card rounded-3xl p-6 md:p-8 ${
              order.orderStatus === 'AWAITING_PRESCRIPTION' ? 'ring-2 ring-amber-300 bg-amber-50/30' : ''
            }`}>
              <h3 className="text-xl font-extrabold text-slate-900 mb-6 border-b-2 border-slate-100 pb-4 flex items-center gap-3">
                <FileText className="w-6 h-6 text-brand-500" /> Prescription Details
              </h3>

              {order.orderStatus === 'AWAITING_PRESCRIPTION' && (
                <div className="bg-white p-6 rounded-2xl border-dashed border-2 border-slate-200">
                  <div className="flex items-center gap-2 text-amber-700 text-sm font-bold mb-4">
                    <AlertCircle className="w-5 h-5" /> Upload required to process your order
                  </div>
                  <UploadCard onFileSelect={setRxFile} disabled={rxUploading} />
                  {rxError && <p className="text-sm text-red-500 mt-3 font-bold">{rxError}</p>}
                  <button
                    onClick={handleRxUpload}
                    disabled={!rxFile || rxUploading}
                    className="mt-6 w-full py-3.5 bg-brand-600 hover:bg-brand-700 text-white font-extrabold rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:shadow-none"
                  >
                    {rxUploading ? 'Uploading Document...' : 'Submit Prescription'}
                  </button>
                </div>
              )}

              {order.prescriptionStatus === 'PENDING' && (
                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <StatusBadge status="PENDING" />
                  <span className="text-sm font-medium text-slate-600">Currently under pharmacist review</span>
                </div>
              )}
              {order.prescriptionStatus === 'APPROVED' && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-heal-50 rounded-2xl border border-heal-100">
                  <div className="flex items-center gap-3">
                    <StatusBadge status="APPROVED" />
                    <span className="text-sm font-medium text-heal-800">Prescription verified</span>
                  </div>
                  {order.prescriptionId && (
                    <Link to={`/prescriptions/${order.prescriptionId}`} className="text-sm bg-white px-4 py-2 rounded-lg text-brand-600 hover:text-brand-700 font-bold border border-heal-200 shadow-sm transition-colors">
                      View Document
                    </Link>
                  )}
                </div>
              )}
              {order.prescriptionStatus === 'REJECTED' && (
                <div className="p-4 bg-red-50 rounded-2xl border border-red-100">
                  <StatusBadge status="REJECTED" />
                  <p className="text-sm font-semibold text-red-700 mt-2">Your prescription was rejected. Please upload a valid one to proceed.</p>
                </div>
              )}
            </div>
          )}

          <div className="premium-card rounded-3xl p-6 md:p-8">
            <h3 className="text-xl font-extrabold text-slate-900 mb-6 flex items-center gap-3 border-b-2 border-slate-100 pb-4">
              <Package className="w-6 h-6 text-brand-500" /> Items Ordered ({order.orderItems.length})
            </h3>
            
            <div className="space-y-6">
              {order.orderItems.map((item, idx) => (
                <div key={item.id}>
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-2xl bg-slate-50 flex items-center justify-center flex-shrink-0 border border-slate-100 shadow-sm overflow-hidden">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.medicineName} className="w-full h-full object-cover" />
                      ) : (
                        <Package className="w-8 h-8 text-slate-300" />
                      )}
                    </div>
                    <div className="flex-1">
                      <Link to={`/medicines/${item.medicineId}`} className="text-lg font-extrabold text-slate-900 hover:text-brand-600 transition-colors line-clamp-1">
                        {item.medicineName}
                      </Link>
                      <p className="text-sm font-medium text-slate-500 mt-1">Qty: {item.quantity} × ₹{(parseFloat(item.price) * 83).toFixed(2)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-extrabold text-slate-900">₹{(parseFloat(item.subtotal) * 83).toFixed(2)}</p>
                    </div>
                  </div>
                  {idx < order.orderItems.length - 1 && <div className="border-b border-dashed border-slate-200 mt-6"></div>}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="premium-card rounded-3xl p-6 md:p-8 bg-slate-900 text-white shadow-xl relative overflow-hidden">
            {/* Receipt decor */}
            <div className="absolute top-0 left-0 w-full h-2 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPgo8cGF0aCBkPSJNMCAwIEw0IDggTDggMCBaIiBmaWxsPSIjZjhmOWZhIi8+Cjwvc3ZnPg==')] bg-repeat-x opacity-20"></div>
            
            <h3 className="text-lg font-extrabold mb-6 flex items-center gap-2 border-b border-slate-700 pb-4 text-white">
              <Receipt className="w-5 h-5 text-brand-400" /> Payment Summary
            </h3>
            
            <div className="space-y-4 text-sm mb-6 font-medium">
              <div className="flex justify-between text-slate-300">
                <span>Subtotal</span>
                <span className="text-white">₹{(parseFloat(order.totalAmount) * 83).toFixed(2)}</span>
              </div>
              {parseFloat(order.discount) > 0 && (
                <div className="flex justify-between text-heal-400">
                  <span>Discount</span>
                  <span className="font-bold">-₹{(parseFloat(order.discount) * 83).toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-300">
                <span>Delivery</span>
                <span className="text-white">
                  {parseFloat(order.deliveryCharge) === 0 ? 'Free' : `$₹{(parseFloat(order.deliveryCharge) * 83).toFixed(2)}`}
                </span>
              </div>
            </div>
            
            <div className="pt-5 border-t border-dashed border-slate-700">
              <div className="flex justify-between items-end">
                <span className="font-extrabold text-slate-200">Total</span>
                <span className="text-3xl font-extrabold text-brand-400">₹{(parseFloat(order.finalAmount) * 83).toFixed(2)}</span>
              </div>
              <p className="text-right text-xs font-semibold text-slate-400 mt-2">Paid via {order.paymentMethod}</p>
            </div>
          </div>

          <div className="premium-card rounded-3xl p-6 md:p-8">
            <h3 className="text-lg font-extrabold text-slate-900 mb-4 border-b-2 border-slate-100 pb-3">Shipping Details</h3>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <p className="text-sm text-slate-700 font-medium whitespace-pre-line leading-relaxed mb-3">{order.shippingAddress}</p>
              <div className="pt-3 border-t border-slate-200 flex items-center gap-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Phone</span>
                <span className="text-sm font-bold text-slate-800">{order.phoneNumber}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailsPage;
