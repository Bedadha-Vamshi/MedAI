import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { CreditCard, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { getCart } from '../services/cartService';
import { checkout } from '../services/orderService';
import { uploadPrescription } from '../services/prescriptionService';
import OrderSummary from '../components/OrderSummary';
import LoadingSpinner from '../components/LoadingSpinner';
import UploadCard from '../components/UploadCard';
import CouponModal from '../components/CouponModal';
import PaymentForm from '../components/PaymentForm';
import { AlertCircle, Tag, CheckCircle2 } from 'lucide-react';

const CheckoutPage = () => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [error, setError] = useState(null);
  const [prescriptionFile, setPrescriptionFile] = useState(null);
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [createdOrder, setCreatedOrder] = useState(null);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { paymentMethod: 'Cash on Delivery (COD)' }
  });

  useEffect(() => {
    getCart()
      .then(res => {
        if (!res.data.items || res.data.items.length === 0) navigate('/cart');
        else setCart(res.data);
      })
      .catch(() => navigate('/cart'))
      .finally(() => setLoading(false));
  }, [navigate]);

  const requiresPrescription = cart?.items?.some(item => item.prescriptionRequired) || false;

  const onSubmit = async (data) => {
    if (requiresPrescription && !prescriptionFile) {
      setError('A prescription is required for one or more medicines in your cart. Please upload it.');
      return;
    }

    setCheckoutLoading(true);
    setError(null);
    try {
      // Step 1: Upload prescription if needed
      let prescriptionId = null;
      if (requiresPrescription && prescriptionFile) {
        const uploadRes = await uploadPrescription(prescriptionFile);
        prescriptionId = uploadRes.data.id;
      }

      // Step 2: Checkout
      const checkoutData = { 
        ...data, 
        prescriptionId, 
        couponCode: appliedCoupon ? appliedCoupon.couponCode : null 
      };
      const res = await checkout(checkoutData);
      
      setCreatedOrder(res.data);
      setShowPaymentForm(true);
    } catch (e) {
      setError(e.response?.data?.message || 'Checkout failed. Please try again.');
      setCheckoutLoading(false);
    }
  };

  if (loading) return <div className="py-20"><LoadingSpinner text="Preparing checkout..." /></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900">Checkout</h1>
        <p className="text-slate-500">Provide shipping details to complete your order.</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl font-medium animate-fade-in">
          {error}
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1">
          <form id="checkout-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            
            {/* Shipping Address */}
            <div className="glass-panel rounded-3xl p-8">
              <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-brand-500" /> Shipping Address
              </h3>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Full Address *</label>
                <textarea 
                  rows={3} 
                  className={`medical-input ${errors.shippingAddress ? 'border-red-300' : ''}`}
                  placeholder="Street, City, Zip Code..."
                  {...register('shippingAddress', { required: 'Shipping address is required' })}
                />
                {errors.shippingAddress && <p className="mt-1 text-xs text-red-500">{errors.shippingAddress.message}</p>}
              </div>
            </div>

            {/* Contact Info */}
            <div className="glass-panel rounded-3xl p-8">
              <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Phone className="w-5 h-5 text-brand-500" /> Contact Details
              </h3>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Phone Number *</label>
                <input 
                  type="tel"
                  className={`medical-input ${errors.phoneNumber ? 'border-red-300' : ''}`}
                  placeholder="+1 (555) 000-0000"
                  {...register('phoneNumber', { 
                    required: 'Phone number is required',
                    pattern: { value: /^\+?[0-9\s-]{7,15}$/, message: 'Invalid phone number format' }
                  })}
                />
                {errors.phoneNumber && <p className="mt-1 text-xs text-red-500">{errors.phoneNumber.message}</p>}
              </div>
            </div>

            {/* Prescription Upload (Conditional) */}
            {requiresPrescription && (
              <div className="glass-panel rounded-3xl p-8 border-2 border-amber-200 bg-amber-50/30">
                <h3 className="text-xl font-bold text-slate-900 mb-2 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-500" /> Prescription Required
                </h3>
                <p className="text-sm text-slate-600 mb-6">
                  One or more medicines in your cart require a valid prescription. Please upload it below to proceed.
                </p>
                <UploadCard 
                  onFileSelect={(file) => {
                    setPrescriptionFile(file);
                    setError(null);
                  }}
                  disabled={checkoutLoading}
                />
              </div>
            )}

            {/* Payment Method */}
            <div className="glass-panel rounded-3xl p-8">
              <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-brand-500" /> Payment Method
              </h3>
              <div className="p-4 border-2 border-brand-500 bg-brand-50 rounded-2xl flex items-center gap-3 cursor-pointer">
                <div className="w-5 h-5 rounded-full border-4 border-brand-500 flex-shrink-0"></div>
                <div className="flex-1">
                  <p className="font-bold text-brand-800">Cash on Delivery (COD)</p>
                  <p className="text-sm text-brand-600">Pay when you receive your medicines.</p>
                </div>
              </div>
              <input type="hidden" {...register('paymentMethod')} />
            </div>

            {/* Coupons Section */}
            <div className="glass-panel rounded-3xl p-8">
              <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Tag className="w-5 h-5 text-brand-500" /> Coupons & Offers
              </h3>
              {appliedCoupon ? (
                <div className="p-4 bg-heal-50 border border-heal-200 rounded-2xl flex justify-between items-center">
                  <div className="flex items-center gap-2 text-heal-800">
                    <CheckCircle2 className="w-5 h-5 text-heal-600" />
                    <span>Applied <strong>{appliedCoupon.couponCode}</strong> (-₹{(parseFloat(appliedCoupon.discountAmount) * 83).toFixed(2)})</span>
                  </div>
                  <button type="button" className="text-red-500 text-sm font-semibold hover:underline" onClick={() => setAppliedCoupon(null)}>
                    Remove
                  </button>
                </div>
              ) : (
                <button type="button" className="w-full py-3 border-2 border-dashed border-slate-200 hover:border-brand-500 text-slate-600 hover:text-brand-600 font-bold rounded-2xl transition-all flex justify-center items-center gap-2" onClick={() => setShowCouponModal(true)}>
                  🏷️ Apply Coupon Code
                </button>
              )}
            </div>

            <p className="text-sm text-slate-500 flex items-center gap-1.5 justify-center mt-4">
              <ShieldCheck className="w-4 h-4 text-heal-500" /> Safe and secure checkout
            </p>

          </form>
        </div>

        <div className="w-full lg:w-[400px] flex-shrink-0">
          <div className="sticky top-24">
            <OrderSummary 
              cart={cart} 
              onCheckout={() => document.getElementById('checkout-form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }))}
              loading={checkoutLoading}
              couponCode={appliedCoupon?.couponCode}
              couponDiscount={appliedCoupon?.discountAmount}
            />
          </div>
        </div>
      </div>

      {showCouponModal && (
        <CouponModal
          orderAmount={cart?.grandTotal || 0}
          onApply={(couponData) => {
            setAppliedCoupon(couponData);
            setShowCouponModal(false);
          }}
          onClose={() => setShowCouponModal(false)}
        />
      )}

      {showPaymentForm && createdOrder && (
        <PaymentForm
          orderId={createdOrder.id}
          totalAmount={parseFloat(createdOrder.finalAmount)}
          onSuccess={(verifyRes) => {
            setShowPaymentForm(false);
            navigate('/order-success', { state: { order: createdOrder } });
          }}
          onCancel={() => {
            setShowPaymentForm(false);
            navigate('/orders'); // Redirect to orders list so they can pay later
          }}
        />
      )}
    </div>
  );
};

export default CheckoutPage;
