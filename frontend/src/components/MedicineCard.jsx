import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, AlertCircle, Package } from 'lucide-react';

const MedicineCard = ({ medicine }) => {
  const hasDiscount = medicine.discount && parseFloat(medicine.discount) > 0;
  const isOutOfStock = medicine.stock === 0;

  return (
    <Link
      to={`/medicines/${medicine.id}`}
      className="group glass-panel rounded-3xl overflow-hidden hover:shadow-xl hover:shadow-brand-500/10 hover:-translate-y-1 transition-all duration-300 flex flex-col"
    >
      {/* Image */}
      <div className="relative h-48 bg-gradient-to-br from-brand-50 to-heal-50 overflow-hidden">
        {medicine.imageUrl ? (
          <img
            src={medicine.imageUrl}
            alt={medicine.medicineName}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-16 h-16 text-brand-200" />
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {hasDiscount && (
            <span className="px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-lg shadow-sm">
              -{medicine.discount}%
            </span>
          )}
          {medicine.prescriptionRequired && (
            <span className="px-2 py-0.5 bg-amber-500 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> Rx
            </span>
          )}
          {isOutOfStock && (
            <span className="px-2 py-0.5 bg-slate-600 text-white text-xs font-bold rounded-lg shadow-sm">
              Out of Stock
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        <div className="mb-1">
          <span className="text-xs font-semibold text-brand-500 uppercase tracking-wider">
            {medicine.categoryName}
          </span>
        </div>
        <h3 className="font-bold text-slate-900 text-base leading-snug mb-1 group-hover:text-brand-600 transition-colors line-clamp-2">
          {medicine.medicineName}
        </h3>
        {medicine.genericName && (
          <p className="text-xs text-slate-400 mb-3 italic">{medicine.genericName}</p>
        )}
        <p className="text-xs text-slate-500 line-clamp-2 mb-4 flex-1">{medicine.description}</p>

        {/* Price row */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <div>
            <span className="text-xl font-extrabold text-slate-900">
              ₹{(parseFloat(medicine.discountedPrice) * 83).toFixed(2)}
            </span>
            {hasDiscount && (
              <span className="ml-2 text-sm text-slate-400 line-through">
                ₹{(parseFloat(medicine.price) * 83).toFixed(2)}
              </span>
            )}
          </div>
          <div className={`px-2 py-1 rounded-lg text-xs font-semibold ${
            isOutOfStock
              ? 'bg-slate-100 text-slate-500'
              : 'bg-heal-50 text-heal-600'
          }`}>
            {isOutOfStock ? 'Out of Stock' : `${medicine.stock} left`}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default MedicineCard;
