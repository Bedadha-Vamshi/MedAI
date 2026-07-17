import React, { useEffect, useState } from 'react';
import { ShoppingCart, Trash2, AlertCircle } from 'lucide-react';
import { getCart, updateCartQuantity, removeFromCart, clearCart } from '../services/cartService';
import CartCard from '../components/CartCard';
import OrderSummary from '../components/OrderSummary';
import EmptyCartState from '../components/EmptyCartState';
import LoadingSpinner from '../components/LoadingSpinner';

const CartPage = () => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchCart = async () => {
    try {
      const res = await getCart();
      setCart(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCart(); }, []);

  const handleUpdateQuantity = async (medicineId, quantity) => {
    setActionLoading(true);
    try {
      const res = await updateCartQuantity(medicineId, quantity);
      setCart(res.data);
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to update quantity');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemove = async (medicineId) => {
    setActionLoading(true);
    try {
      const res = await removeFromCart(medicineId);
      setCart(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(false);
    }
  };

  const handleClearCart = async () => {
    if (!window.confirm('Are you sure you want to clear your cart?')) return;
    setActionLoading(true);
    try {
      await clearCart();
      setCart({ ...cart, items: [], subtotal: 0, totalDiscount: 0, grandTotal: 0 });
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <div className="py-20"><LoadingSpinner text="Loading your cart..." /></div>;

  const hasItems = cart && cart.items && cart.items.length > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-2xl bg-brand-100 flex items-center justify-center text-brand-600">
          <ShoppingCart className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Your Cart</h1>
          <p className="text-slate-500">Review your items before checkout.</p>
        </div>
      </div>

      {!hasItems ? (
        <EmptyCartState />
      ) : (
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1">
            <div className="flex justify-between items-center mb-4 px-2">
              <span className="font-semibold text-slate-700">{cart.items.length} Items</span>
              <button 
                onClick={handleClearCart}
                disabled={actionLoading}
                className="text-sm font-semibold text-red-500 hover:text-red-600 flex items-center gap-1 transition-colors disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" /> Clear Cart
              </button>
            </div>

            {/* Prescription warning banner */}
            {cart.items.some(i => i.prescriptionRequired) && (
              <div className="flex items-start gap-3 p-4 mb-4 bg-amber-50 border border-amber-200 rounded-2xl animate-fade-in">
                <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-amber-800">Prescription Required</p>
                  <p className="text-xs text-amber-700 mt-0.5">One or more items in your cart need a valid prescription. You will be asked to upload it during checkout.</p>
                </div>
              </div>
            )}
            <div className={`transition-opacity ${actionLoading ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
              {cart.items.map(item => (
                <CartCard 
                  key={item.id} 
                  item={item} 
                  onUpdateQuantity={handleUpdateQuantity} 
                  onRemove={handleRemove}
                  disabled={actionLoading}
                />
              ))}
            </div>
          </div>
          <div className="w-full lg:w-96 flex-shrink-0">
            <div className="sticky top-24">
              <OrderSummary cart={cart} disableCheckout={actionLoading} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
