import React from 'react';
import { Package, Trash2, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';

const WishlistCard = ({ item, onRemove, onMoveToCart, disabled }) => {
  const isOutOfStock = item.stockAvailable === 0;

  return (
    <div className="glass-panel rounded-3xl overflow-hidden hover:shadow-xl hover:shadow-brand-500/10 transition-all duration-300 flex flex-col h-full">
      <Link to={`/medicines/${item.medicineId}`} className="relative h-48 bg-gradient-to-br from-brand-50 to-heal-50 overflow-hidden block">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt={item.medicineName} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-16 h-16 text-brand-200" />
          </div>
        )}
        {isOutOfStock && (
          <div className="absolute top-3 left-3 px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-lg shadow-sm">
            Out of Stock
          </div>
        )}
      </Link>
      
      <div className="p-5 flex flex-col flex-1">
        <Link to={`/medicines/${item.medicineId}`} className="font-bold text-slate-900 text-base leading-snug mb-1 hover:text-brand-600 transition-colors line-clamp-2 flex-1">
          {item.medicineName}
        </Link>
        
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xl font-extrabold text-slate-900">
            ₹{(parseFloat(item.discountedPrice) * 83).toFixed(2)}
          </span>
          {item.price > item.discountedPrice && (
            <span className="text-sm text-slate-400 line-through">
              ₹{(parseFloat(item.price) * 83).toFixed(2)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 mt-auto">
          <button
            onClick={() => onMoveToCart(item.medicineId)}
            disabled={isOutOfStock || disabled}
            className="flex-1 py-2.5 bg-brand-50 hover:bg-brand-100 text-brand-600 font-semibold rounded-xl flex justify-center items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ShoppingCart className="w-4 h-4" /> Move to Cart
          </button>
          <button
            onClick={() => onRemove(item.medicineId)}
            disabled={disabled}
            className="w-11 h-11 flex justify-center items-center bg-red-50 hover:bg-red-100 text-red-500 rounded-xl transition-all disabled:opacity-50 flex-shrink-0"
            title="Remove from Wishlist"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default WishlistCard;
