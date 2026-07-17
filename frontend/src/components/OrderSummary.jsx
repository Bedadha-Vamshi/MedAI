import React from 'react';
import { ArrowRight, ShoppingBag, Tag } from 'lucide-react';
import { Link } from 'react-router-dom';

const OrderSummary = ({ cart, onCheckout, disableCheckout = false, loading = false, couponCode = null, couponDiscount = 0 }) => {
  if (!cart) return null;

  const couponVal = parseFloat(couponDiscount) || 0;
  const finalTotal = Math.max(0, parseFloat(cart.grandTotal) - couponVal);

  return (
    <div className="premium-card p-6 md:p-8 text-white relative overflow-hidden bg-gradient-to-br from-slate-900 to-brand-900 border-0 shadow-2xl">
      <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/20 rounded-full blur-[80px] -mr-10 -mt-10 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-heal-500/10 rounded-full blur-[80px] -ml-10 -mb-10 pointer-events-none" />
      
      <div className="relative z-10">
        <h3 className="text-xl font-extrabold mb-8 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/20">
            <ShoppingBag className="w-5 h-5 text-brand-300" />
          </div>
          Order Summary
        </h3>
 
        <div className="space-y-4 text-sm mb-6">
          <div className="flex justify-between text-slate-200">
            <span className="font-semibold text-slate-300">Subtotal</span>
            <span className="font-bold text-white">₹{(parseFloat(cart.subtotal) * 83).toFixed(2)}</span>
          </div>
          {parseFloat(cart.totalDiscount) > 0 && (
            <div className="flex justify-between items-center text-heal-300 border-b border-dashed border-white/10 pb-2">
              <span className="font-semibold flex items-center gap-1.5"><Tag className="w-3.5 h-3.5" /> Total Discount</span>
              <span className="font-bold">-₹{(parseFloat(cart.totalDiscount) * 83).toFixed(2)}</span>
            </div>
          )}
          {couponVal > 0 && (
            <div className="flex justify-between items-center text-heal-300 border-b border-dashed border-white/10 pb-2 animate-fade-in">
              <span className="font-semibold flex items-center gap-1.5"><Tag className="w-3.5 h-3.5" /> Coupon ({couponCode})</span>
              <span className="font-bold">-₹{(couponVal * 83).toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between text-slate-200 pt-2">
            <span className="font-semibold text-slate-300">Delivery Charge</span>
            <span className="font-bold text-white">
              {parseFloat(cart.deliveryCharge) === 0 ? 'Free' : `₹₹{(parseFloat(cart.deliveryCharge) * 83).toFixed(2)}`}
            </span>
          </div>
        </div>

        <div className="pt-6 mt-6 border-t border-white/20 mb-8 relative">
          <div className="absolute -top-3 -left-8 w-6 h-6 rounded-full bg-slate-50 shadow-inner" />
          <div className="absolute -top-3 -right-8 w-6 h-6 rounded-full bg-slate-50 shadow-inner" />
          <div className="flex justify-between items-end">
            <span className="text-sm font-bold text-slate-300 mb-1 uppercase tracking-wider">Grand Total</span>
            <span className="text-4xl font-extrabold bg-gradient-to-r from-white to-brand-100 bg-clip-text text-transparent">
              ₹{(finalTotal * 83).toFixed(2)}
            </span>
          </div>
        </div>

        {onCheckout ? (
          <button 
            onClick={onCheckout}
            disabled={disableCheckout || loading}
            className="w-full py-4 bg-white hover:bg-slate-50 text-slate-900 font-extrabold rounded-2xl transition-all shadow-[0_8px_30px_rgba(255,255,255,0.2)] flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed hover:-translate-y-0.5 active:translate-y-0"
          >
            {loading ? 'Processing Secure Payment...' : 'Proceed to Checkout'} <ArrowRight className="w-5 h-5" />
          </button>
        ) : (
          <Link 
            to="/checkout"
            className="w-full py-4 bg-white hover:bg-slate-50 text-slate-900 font-extrabold rounded-2xl transition-all shadow-[0_8px_30px_rgba(255,255,255,0.2)] flex justify-center items-center gap-2 hover:-translate-y-0.5 active:translate-y-0"
          >
            Proceed to Checkout <ArrowRight className="w-5 h-5" />
          </Link>
        )}
      </div>
    </div>
  );
};

export default OrderSummary;
