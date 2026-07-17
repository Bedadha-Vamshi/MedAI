import React, { useState } from 'react';
import { Tag, X, CheckCircle2, AlertCircle, Sparkles, Loader2 } from 'lucide-react';
import { validateCoupon } from '../services/couponService';

const SUGGESTED_CODES = ['WELCOME10', 'HEALTH20', 'SAVE15', 'FIRST50'];

const CouponModal = ({ orderAmount, onApply, onClose }) => {
  const [couponCode, setCouponCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleApply = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const response = await validateCoupon(couponCode.trim(), orderAmount);
      setSuccess(`🎉 Coupon applied! You save ₹₹{(parseFloat(response.data.discountAmount) * 83).toFixed(2)}`);
      setTimeout(() => onApply(response.data), 1400);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid coupon code or minimum order not met.');
    } finally {
      setLoading(false);
    }
  };

  const applyChip = (code) => {
    setCouponCode(code);
    setError('');
    setSuccess('');
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-card"
        style={{ maxWidth: '440px' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-header">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-50 flex items-center justify-center">
              <Tag className="w-5 h-5 text-brand-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Apply Coupon</h3>
              <p className="text-xs text-slate-500">Enter a promo code to get discounts</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="modal-body">
          {/* Suggested Codes */}
          <div className="mb-5">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-brand-500" /> Popular Codes
            </p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_CODES.map(code => (
                <button
                  key={code}
                  type="button"
                  onClick={() => applyChip(code)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    couponCode === code
                      ? 'bg-brand-50 border-brand-300 text-brand-700'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          {/* Coupon Input */}
          <form onSubmit={handleApply}>
            <label className="input-label">Coupon Code</label>
            <div className="relative">
              <input
                id="coupon-code-input"
                type="text"
                value={couponCode}
                onChange={(e) => { setCouponCode(e.target.value.toUpperCase()); setError(''); setSuccess(''); }}
                placeholder="e.g. WELCOME10"
                required
                disabled={loading || !!success}
                className="medical-input pr-28 font-mono text-lg tracking-widest uppercase"
              />
              <button
                type="submit"
                disabled={loading || !couponCode.trim() || !!success}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 bg-brand-500 hover:bg-brand-600 disabled:bg-brand-200 text-white text-sm font-bold rounded-xl transition-all disabled:cursor-not-allowed"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Apply'}
              </button>
            </div>

            {/* Feedback */}
            {error && (
              <div className="mt-3 p-3 alert-error flex items-center gap-2 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
              </div>
            )}
            {success && (
              <div className="mt-3 p-3 alert-success flex items-center gap-2 text-sm font-semibold">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-heal-600" /> {success}
              </div>
            )}

            {/* Order Total */}
            <div className="mt-5 p-3 bg-slate-50 rounded-2xl flex justify-between items-center">
              <span className="text-xs text-slate-500 font-medium">Order Amount</span>
              <span className="font-bold text-slate-900">₹{(parseFloat(orderAmount) * 83).toFixed(2)}</span>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mt-5">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="flex-1 btn-secondary text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CouponModal;
