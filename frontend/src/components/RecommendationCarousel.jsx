import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getRecommendations } from '../services/recommendationService';
import LoadingSkeleton from './LoadingSkeleton';
import { Sparkles, ShoppingBag } from 'lucide-react';

const RecommendationCarousel = ({ medicineId = null }) => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getRecommendations(medicineId)
      .then((res) => setRecommendations(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [medicineId]);

  if (loading) return <LoadingSkeleton type="card" count={4} />;
  if (recommendations.length === 0) return null;

  return (
    <div className="mt-12 mb-16">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-brand-500" />
            Recommended for You
          </h3>
          <p className="text-slate-500 mt-1">Based on your activity, wishlist, and popular items</p>
        </div>
      </div>

      <div className="flex overflow-x-auto pb-6 -mx-4 px-4 snap-x snap-mandatory gap-6 hide-scrollbar">
        {recommendations.map((rec) => {
          const hasDiscount = parseFloat(rec.discount) > 0;
          // Convert USD to INR (Assuming 1 USD = 83 INR)
          const currentPriceINR = (parseFloat(rec.discountedPrice) * 83).toFixed(2);
          const originalPriceINR = (parseFloat(rec.price) * 83).toFixed(2);

          return (
            <Link
              key={rec.id}
              to={`/medicines/${rec.id}`}
              className="flex-none w-72 snap-center group bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative"
            >
              {rec.reason && (
                <div className="absolute top-4 left-4 z-10">
                  <span className="px-3 py-1 bg-brand-500 text-white text-xs font-bold uppercase tracking-wider rounded-full shadow-md">
                    {rec.reason}
                  </span>
                </div>
              )}
              
              <div className="relative h-48 bg-slate-50 overflow-hidden flex items-center justify-center">
                {rec.imageUrl ? (
                  <img 
                    src={rec.imageUrl} 
                    alt={rec.medicineName} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => { e.target.src = 'https://via.placeholder.com/300x200?text=Medicine'; }}
                  />
                ) : (
                  <div className="text-5xl opacity-50 filter grayscale group-hover:grayscale-0 transition-all duration-300">💊</div>
                )}
                
                {/* Overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>

              <div className="p-5">
                <span className="text-[10px] font-bold text-brand-600 uppercase tracking-widest block mb-1">
                  {rec.categoryName}
                </span>
                <h4 className="text-lg font-bold text-slate-900 leading-tight mb-1 group-hover:text-brand-600 transition-colors line-clamp-1">
                  {rec.medicineName}
                </h4>
                {rec.genericName && (
                  <span className="text-sm text-slate-500 block line-clamp-1 mb-4">
                    {rec.genericName}
                  </span>
                )}
                
                <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-100">
                  <div className="flex flex-col">
                    <span className="text-xl font-extrabold text-slate-900">
                      ₹{currentPriceINR}
                    </span>
                    {hasDiscount && (
                      <span className="text-sm text-slate-400 line-through font-medium">
                        ₹{originalPriceINR}
                      </span>
                    )}
                  </div>
                  <div className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                    rec.stock > 0 
                      ? 'bg-emerald-50 text-emerald-700' 
                      : 'bg-red-50 text-red-700'
                  }`}>
                    {rec.stock > 0 ? `${rec.stock} left` : 'Out of Stock'}
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default RecommendationCarousel;
