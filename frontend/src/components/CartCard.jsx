import React from 'react';
import { Package, Trash2, AlertCircle } from 'lucide-react';
import QuantitySelector from './QuantitySelector';

const CartCard = ({ item, onUpdateQuantity, onRemove, disabled }) => {
  return (
    <div className="premium-card p-5 mb-4 flex flex-col sm:flex-row items-center gap-6">
      {/* Image */}
      <div className="w-full sm:w-28 h-28 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden flex-shrink-0 shadow-inner">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt={item.medicineName} className="w-full h-full object-cover" />
        ) : (
          <Package className="w-10 h-10 text-slate-300" />
        )}
      </div>

      {/* Details */}
      <div className="flex-1 text-center sm:text-left w-full">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-2">
          <div>
            <h3 className="font-extrabold text-slate-900 text-lg leading-tight mb-1">{item.medicineName}</h3>
            {item.prescriptionRequired && (
              <span className="badge badge-warning inline-flex mb-2">
                <AlertCircle className="w-3.5 h-3.5" /> Prescription Required
              </span>
            )}
            <div className="flex items-center justify-center sm:justify-start gap-2 text-sm">
              <span className="font-bold text-slate-700">₹{(parseFloat(item.discountedPrice) * 83).toFixed(2)}</span>
              <span className="text-slate-500">each</span>
              {item.originalPrice > item.discountedPrice && (
                <span className="line-through text-slate-400 text-xs ml-1">₹{(parseFloat(item.originalPrice) * 83).toFixed(2)}</span>
              )}
            </div>
          </div>
          
          {/* Subtotal (Desktop top right) */}
          <div className="hidden sm:block text-right">
            <p className="text-xs uppercase tracking-widest font-bold text-slate-400 mb-0.5">Subtotal</p>
            <p className="text-xl font-extrabold text-brand-600">₹{(parseFloat(item.subtotal) * 83).toFixed(2)}</p>
          </div>
        </div>
        
        {/* Actions */}
        <div className="flex items-center justify-center sm:justify-start gap-4 mt-4 pt-4 border-t border-slate-100">
          <QuantitySelector 
            quantity={item.quantity} 
            maxStock={item.stockAvailable}
            onIncrease={() => onUpdateQuantity(item.medicineId, item.quantity + 1)}
            onDecrease={() => onUpdateQuantity(item.medicineId, item.quantity - 1)}
            disabled={disabled}
          />
          <div className="w-px h-6 bg-slate-200" />
          <button 
            onClick={() => onRemove(item.medicineId)}
            disabled={disabled}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold text-red-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" /> Remove
          </button>
        </div>

        {/* Subtotal (Mobile bottom center) */}
        <div className="sm:hidden mt-4 pt-4 border-t border-slate-100">
          <p className="text-xs uppercase tracking-widest font-bold text-slate-400 mb-0.5">Subtotal</p>
          <p className="text-2xl font-extrabold text-brand-600">₹{(parseFloat(item.subtotal) * 83).toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
};

export default CartCard;
