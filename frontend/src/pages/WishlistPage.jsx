import React, { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { getWishlist, removeFromWishlist, moveToCart } from '../services/wishlistService';
import WishlistCard from '../components/WishlistCard';
import EmptyCartState from '../components/EmptyCartState';
import LoadingSpinner from '../components/LoadingSpinner';

const WishlistPage = () => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchWishlist = async () => {
    try {
      const res = await getWishlist();
      setWishlist(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchWishlist(); }, []);

  const handleRemove = async (medicineId) => {
    setActionLoading(true);
    try {
      await removeFromWishlist(medicineId);
      setWishlist(wishlist.filter(i => i.medicineId !== medicineId));
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(false);
    }
  };

  const handleMoveToCart = async (medicineId) => {
    setActionLoading(true);
    try {
      await moveToCart(medicineId);
      setWishlist(wishlist.filter(i => i.medicineId !== medicineId));
      // Optional: Add a toast notification here
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to move to cart');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <div className="py-20"><LoadingSpinner text="Loading wishlist..." /></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center text-red-500">
          <Heart className="w-6 h-6 fill-current" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Your Wishlist</h1>
          <p className="text-slate-500">Saved medicines for later purchase.</p>
        </div>
      </div>

      {wishlist.length === 0 ? (
        <EmptyCartState 
          title="Wishlist is empty" 
          description="Save your favorite medicines here for quick access later."
        />
      ) : (
        <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 transition-opacity ${actionLoading ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
          {wishlist.map(item => (
            <WishlistCard 
              key={item.id} 
              item={item} 
              onRemove={handleRemove}
              onMoveToCart={handleMoveToCart}
              disabled={actionLoading}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default WishlistPage;
