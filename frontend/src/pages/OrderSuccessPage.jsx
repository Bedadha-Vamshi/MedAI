import React from 'react';
import { useLocation, Navigate, Link } from 'react-router-dom';
import { CheckCircle2, ChevronRight, ShoppingBag } from 'lucide-react';

const OrderSuccessPage = () => {
  const location = useLocation();
  const order = location.state?.order;

  if (!order) return <Navigate to="/" replace />;

  return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <div className="w-24 h-24 bg-heal-100 rounded-full flex items-center justify-center mx-auto mb-8 animate-fade-in-up">
        <CheckCircle2 className="w-12 h-12 text-heal-500" />
      </div>
      
      <h1 className="text-4xl font-extrabold text-slate-900 mb-4 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
        Order Confirmed!
      </h1>
      <p className="text-lg text-slate-500 mb-8 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
        Thank you for your purchase. Your order number is <span className="font-bold text-brand-600">#{order.orderNumber}</span>.
      </p>

      <div className="glass-panel p-8 rounded-3xl text-left mb-8 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
        <h3 className="font-bold text-slate-900 mb-4 border-b border-slate-100 pb-2">Order Snapshot</h3>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Date</span>
            <span className="font-medium text-slate-900">{new Date(order.createdAt).toLocaleDateString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Total Amount</span>
            <span className="font-medium text-slate-900">₹{(parseFloat(order.finalAmount) * 83).toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Payment Method</span>
            <span className="font-medium text-slate-900">{order.paymentMethod}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up" style={{ animationDelay: '400ms' }}>
        <Link 
          to="/orders"
          className="px-8 py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-2xl transition-all duration-200 flex items-center justify-center gap-2"
        >
          View Orders <ChevronRight className="w-4 h-4" />
        </Link>
        <Link 
          to="/medicines"
          className="px-8 py-3.5 bg-brand-50 text-brand-600 hover:bg-brand-100 font-semibold rounded-2xl transition-all duration-200 flex items-center justify-center gap-2"
        >
          <ShoppingBag className="w-4 h-4" /> Continue Shopping
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
