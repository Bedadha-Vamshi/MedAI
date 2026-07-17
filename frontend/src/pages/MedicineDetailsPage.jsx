import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getMedicineById, getRelatedMedicines } from '../services/medicineService';
import { trackMedicineView } from '../services/recentlyViewedService';
import { getMedicineRatingSummary } from '../services/reviewService';
import { addToCart } from '../services/cartService';
import { addToWishlist } from '../services/wishlistService';
import LoadingSpinner from '../components/LoadingSpinner';
import MedicineCard from '../components/MedicineCard';
import RatingStars from '../components/RatingStars';
import RecommendationCarousel from '../components/RecommendationCarousel';
import { AlertCircle, Package, ArrowLeft, Calendar, Pill, Factory, Tag, Layers, MessageSquare,
         ShoppingCart, Heart, ShoppingBag, CheckCircle2 } from 'lucide-react';

const InfoBadge = ({ icon, label, value, className = '' }) => (
  <div className={`glass-panel rounded-2xl p-4 flex items-start gap-3 ${className}`}>
    <div className="w-9 h-9 rounded-xl bg-brand-50 flex items-center justify-center flex-shrink-0 mt-0.5">
      {icon}
    </div>
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-0.5">{label}</p>
      <p className="font-semibold text-slate-800 text-sm">{value || '—'}</p>
    </div>
  </div>
);

const MedicineDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [medicine, setMedicine] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cartLoading, setCartLoading] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [cartAdded, setCartAdded] = useState(false);
  const [wishlistAdded, setWishlistAdded] = useState(false);
  const [actionError, setActionError] = useState(null);

  const [ratingSummary, setRatingSummary] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    trackMedicineView(id).catch(() => {});
    
    getMedicineById(id)
      .then(res => {
        setMedicine(res.data);
        return Promise.all([
          getRelatedMedicines(id, res.data.categoryId),
          getMedicineRatingSummary(id)
        ]);
      })
      .then(([relatedRes, summaryRes]) => {
        setRelated(relatedRes.data);
        setRatingSummary(summaryRes.data);
      })
      .catch(err => setError(err.response?.data?.message || 'Medicine not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="min-h-[60vh] flex items-center justify-center"><LoadingSpinner text="Loading medicine details..." /></div>;
  if (error) return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <AlertCircle className="w-16 h-16 text-red-300 mx-auto mb-4" />
      <h2 className="text-2xl font-bold text-slate-700 mb-2">Medicine Not Found</h2>
      <p className="text-slate-400 mb-8">{error}</p>
      <Link to="/medicines" className="inline-flex items-center gap-2 px-6 py-3 bg-brand-500 text-white font-semibold rounded-2xl">
        <ArrowLeft className="w-4 h-4" /> Back to Medicines
      </Link>
    </div>
  );

  const hasDiscount = medicine.discount && parseFloat(medicine.discount) > 0;
  const isOutOfStock = medicine.stock === 0;

  const handleAddToCart = async () => {
    setCartLoading(true);
    setActionError(null);
    try {
      await addToCart(medicine.id, 1);
      setCartAdded(true);
      setTimeout(() => setCartAdded(false), 3000);
    } catch (e) {
      setActionError(e.response?.data?.message || 'Failed to add to cart. Please try again.');
    } finally {
      setCartLoading(false);
    }
  };

  const handleAddToWishlist = async () => {
    setWishlistLoading(true);
    setActionError(null);
    try {
      await addToWishlist(medicine.id);
      setWishlistAdded(true);
      setTimeout(() => setWishlistAdded(false), 3000);
    } catch (e) {
      setActionError(e.response?.data?.message || 'Failed to add to wishlist.');
    } finally {
      setWishlistLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-400 mb-8">
        <Link to="/" className="hover:text-brand-500 transition-colors">Home</Link>
        <span>/</span>
        <Link to="/medicines" className="hover:text-brand-500 transition-colors">Medicines</Link>
        <span>/</span>
        <span className="text-slate-700 font-medium truncate">{medicine.medicineName}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-16">
        {/* Left: Image */}
        <div>
          <div className="glass-panel rounded-3xl overflow-hidden aspect-square max-h-[480px] flex items-center justify-center bg-gradient-to-br from-brand-50 to-heal-50">
            {medicine.imageUrl ? (
              <img src={medicine.imageUrl} alt={medicine.medicineName} className="w-full h-full object-cover" />
            ) : (
              <Package className="w-32 h-32 text-brand-200" />
            )}
          </div>
        </div>

        {/* Right: Details */}
        <div>
          {/* Category & Prescription badges */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="px-3 py-1 bg-brand-50 text-brand-600 text-xs font-semibold rounded-full border border-brand-100">
              {medicine.categoryName}
            </span>
            {medicine.prescriptionRequired && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-amber-50 text-amber-700 text-xs font-semibold rounded-full border border-amber-100">
                <AlertCircle className="w-3.5 h-3.5" /> Prescription Required
              </span>
            )}
            {isOutOfStock && (
              <span className="px-3 py-1 bg-red-50 text-red-600 text-xs font-semibold rounded-full border border-red-100">
                Out of Stock
              </span>
            )}
          </div>

          <h1 className="text-3xl font-extrabold text-slate-900 leading-tight mb-1">
            {medicine.medicineName}
          </h1>
          {ratingSummary && (
            <div className="flex items-center gap-2 mb-4">
              <RatingStars rating={ratingSummary.averageRating} size="1rem" />
              <Link to={`/medicines/${id}/reviews`} className="text-sm text-brand-600 font-semibold hover:underline">
                {ratingSummary.totalReviews || 0} reviews
              </Link>
            </div>
          )}
          {medicine.genericName && (
            <p className="text-slate-400 text-base italic mb-6">{medicine.genericName}</p>
          )}

          {/* Price block */}
          <div className="flex items-end gap-3 mb-6">
            <span className="text-4xl font-extrabold text-slate-900">
              ₹{(parseFloat(medicine.discountedPrice) * 83).toFixed(2)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-xl text-slate-400 line-through mb-1">
                  ₹{(parseFloat(medicine.price) * 83).toFixed(2)}
                </span>
                <span className="px-2 py-1 bg-red-500 text-white text-sm font-bold rounded-lg mb-1">
                  -{medicine.discount}% OFF
                </span>
              </>
            )}
          </div>

          {/* Stock indicator */}
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold mb-8 ${
            isOutOfStock ? 'bg-red-50 text-red-600' : medicine.stock < 20 ? 'bg-amber-50 text-amber-700' : 'bg-heal-50 text-heal-700'
          }`}>
            <div className={`w-2 h-2 rounded-full ${isOutOfStock ? 'bg-red-500' : 'bg-heal-500 animate-ping'}`}></div>
            {isOutOfStock ? 'Out of Stock' : `${medicine.stock} units available`}
          </div>

          {/* Info grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
            <InfoBadge icon={<Factory className="w-4 h-4 text-brand-500" />} label="Manufacturer" value={medicine.manufacturer} />
            <InfoBadge icon={<Pill className="w-4 h-4 text-brand-500" />} label="Dosage" value={medicine.dosage} />
            <InfoBadge icon={<Calendar className="w-4 h-4 text-brand-500" />} label="Expiry Date" value={medicine.expiryDate} />
            <InfoBadge icon={<Tag className="w-4 h-4 text-brand-500" />} label="Status" value={medicine.status} />
          </div>

          {/* Description */}
          <div>
            <h3 className="font-bold text-slate-900 mb-2 flex items-center gap-2">
              <Layers className="w-4 h-4 text-brand-500" /> Description
            </h3>
            <p className="text-slate-500 text-sm leading-relaxed">{medicine.description}</p>
          </div>

          {/* Action Buttons */}
          {actionError && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-2xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" /> {actionError}
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-3 mt-8">
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock || cartLoading}
              className="flex-1 py-4 bg-brand-500 hover:bg-brand-600 disabled:bg-brand-300 text-white font-bold rounded-2xl flex justify-center items-center gap-2 transition-all shadow-lg shadow-brand-500/20 disabled:cursor-not-allowed"
            >
              {cartAdded ? (
                <><CheckCircle2 className="w-5 h-5" /> Added to Cart!</>
              ) : cartLoading ? (
                'Adding...'
              ) : (
                <><ShoppingCart className="w-5 h-5" /> {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</>
              )}
            </button>
            <button
              onClick={handleAddToWishlist}
              disabled={wishlistLoading}
              className="flex-1 py-4 bg-white hover:bg-red-50 border-2 border-red-200 hover:border-red-300 text-red-500 font-bold rounded-2xl flex justify-center items-center gap-2 transition-all disabled:opacity-50"
            >
              {wishlistAdded ? (
                <><CheckCircle2 className="w-5 h-5 text-heal-600" /><span className="text-heal-700">Saved to Wishlist!</span></>
              ) : (
                <><Heart className="w-5 h-5" /> Save to Wishlist</>
              )}
            </button>
          </div>
          <Link
            to="/cart"
            className="mt-3 w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-2xl flex justify-center items-center gap-2 transition-all"
          >
            <ShoppingBag className="w-5 h-5" /> View Cart & Checkout
          </Link>
        </div>
      </div>

      {/* Related Medicines */}
      {related.length > 0 && (
        <section className="mb-16">
          <h2 className="text-2xl font-extrabold text-slate-900 mb-6">Related Medicines</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((m) => <MedicineCard key={m.id} medicine={m} />)}
          </div>
        </section>
      )}

      {/* Recommendations Carousel */}
      <section className="mt-10">
        <RecommendationCarousel medicineId={id} />
      </section>
    </div>
  );
};

export default MedicineDetailsPage;
