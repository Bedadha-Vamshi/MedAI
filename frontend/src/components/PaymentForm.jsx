import React, { useState } from 'react';
import { createPaymentSession, verifyPayment } from '../services/paymentService';
import { CreditCard, Lock, CheckCircle2, AlertCircle, X, Loader2, Shield, Wifi } from 'lucide-react';

const GATEWAY_OPTIONS = [
  { value: 'STRIPE', label: 'Stripe', subtitle: 'Cards & Digital Wallets', icon: '💳' },
  { value: 'RAZORPAY', label: 'Razorpay', subtitle: 'UPI, Cards & NetBanking', icon: '🏦' },
];

const PaymentForm = ({ orderId, totalAmount, onSuccess, onCancel }) => {
  const [gateway, setGateway] = useState('STRIPE');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [expiry, setExpiry] = useState('12/28');
  const [cvv, setCvv] = useState('123');
  const [cardName, setCardName] = useState('');

  const formatCardNumber = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiry = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return digits.slice(0, 2) + '/' + digits.slice(2);
    return digits;
  };

  const handlePay = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const sessionRes = await createPaymentSession(orderId, gateway);
      const session = sessionRes.data;
      setTimeout(async () => {
        try {
          const verifyRes = await verifyPayment({
            orderId,
            transactionId: session.transactionId,
            gatewayName: gateway,
            status: 'SUCCESS',
          });
          setSuccessMsg(`Payment approved via ${gateway}! Txn: ${verifyRes.data.transactionId}`);
          setTimeout(() => onSuccess(verifyRes.data), 1600);
        } catch (err) {
          setErrorMsg('Payment verification failed. Please try again.');
          setLoading(false);
        }
      }, 1800);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to initialize payment.');
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={!loading ? onCancel : undefined}>
      <div
        className="modal-card"
        style={{ maxWidth: '480px' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 to-brand-900 text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center backdrop-blur-sm">
              <Lock className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Secure Payment</h3>
              <p className="text-xs text-white/60 flex items-center gap-1 mt-0.5">
                <Shield className="w-3 h-3" /> 256-bit SSL encrypted
              </p>
            </div>
          </div>
          {!loading && (
            <button
              onClick={onCancel}
              className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Amount Banner */}
        <div className="bg-gradient-to-r from-brand-50 to-heal-50 border-b border-slate-100 px-6 py-4 flex items-center justify-between">
          <span className="text-sm text-slate-600 font-medium">Total Amount Due</span>
          <div className="text-right">
            <span className="text-3xl font-extrabold text-slate-900">₹{(totalAmount * 83).toFixed(2)}</span>
          </div>
        </div>

        {/* Body */}
        <div className="p-6">
          <form onSubmit={handlePay} className="space-y-5">
            {/* Gateway Selection */}
            <div>
              <label className="input-label">Payment Method</label>
              <div className="grid grid-cols-2 gap-3">
                {GATEWAY_OPTIONS.map(({ value, label, subtitle, icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setGateway(value)}
                    className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
                      gateway === value
                        ? 'border-brand-500 bg-brand-50'
                        : 'border-slate-200 bg-white hover:border-brand-300 hover:bg-brand-50/50'
                    }`}
                  >
                    <div className="text-2xl mb-1">{icon}</div>
                    <p className={`text-sm font-bold ${gateway === value ? 'text-brand-700' : 'text-slate-800'}`}>{label}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Card Details */}
            <div className="bg-slate-50 rounded-3xl p-5 space-y-4 border border-slate-100">
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-brand-500" /> Card Details
                </p>
                <div className="flex gap-2 text-slate-400">
                  <Wifi className="w-4 h-4" />
                  <span className="text-xs font-mono bg-white border border-slate-200 px-2 py-0.5 rounded-lg">VISA</span>
                  <span className="text-xs font-mono bg-white border border-slate-200 px-2 py-0.5 rounded-lg">MC</span>
                </div>
              </div>

              {/* Card Name */}
              <div>
                <label className="input-label">Cardholder Name</label>
                <input
                  type="text"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  placeholder="Full name on card"
                  className="medical-input"
                />
              </div>

              {/* Card Number */}
              <div>
                <label className="input-label">Card Number</label>
                <div className="relative">
                  <input
                    id="card-number-input"
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                    placeholder="0000 0000 0000 0000"
                    required
                    maxLength={19}
                    className="medical-input pr-12 font-mono text-base tracking-widest"
                  />
                  <CreditCard className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Expiry + CVV */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="input-label">Expiry Date</label>
                  <input
                    id="expiry-input"
                    type="text"
                    value={expiry}
                    onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                    placeholder="MM/YY"
                    required
                    maxLength={5}
                    className="medical-input font-mono"
                  />
                </div>
                <div>
                  <label className="input-label">CVV / CVC</label>
                  <input
                    id="cvv-input"
                    type="password"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.slice(0, 3))}
                    placeholder="•••"
                    required
                    maxLength={3}
                    className="medical-input font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Feedback */}
            {errorMsg && (
              <div className="alert-error flex items-center gap-2 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" /> {errorMsg}
              </div>
            )}
            {successMsg && (
              <div className="alert-success flex items-center gap-2 text-sm font-semibold">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-heal-600" /> {successMsg}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={onCancel}
                disabled={loading}
                className="flex-1 btn-secondary text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || !!successMsg}
                className="flex-2 flex-1 btn-primary flex justify-center items-center gap-2 text-sm"
                style={{ flexGrow: 2 }}
              >
                {loading ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Authenticating...</>
                ) : successMsg ? (
                  <><CheckCircle2 className="w-4 h-4" /> Paid!</>
                ) : (
                  <><Lock className="w-4 h-4" /> Pay ₹{(totalAmount * 83).toFixed(2)}</>
                )}
              </button>
            </div>

            {/* Security note */}
            <p className="text-center text-xs text-slate-400 flex items-center justify-center gap-1.5 pt-1">
              <Shield className="w-3 h-3" /> Your payment info is never stored on our servers
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PaymentForm;
