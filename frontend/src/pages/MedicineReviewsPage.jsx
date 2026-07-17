import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getReviewsByMedicine, getMedicineRatingSummary, getMyReviewStatus, createReview, deleteReview } from '../services/reviewService';
import { getMedicineById } from '../services/medicineService';
import RatingStars from '../components/RatingStars';
import ReviewCard from '../components/ReviewCard';
import ReviewForm from '../components/ReviewForm';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { useAuth } from '../hooks/useAuth';

const MedicineReviewsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [medicine, setMedicine] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState(null);
  const [status, setStatus] = useState({ hasReviewed: false, isVerifiedPurchaser: false });
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchReviewsAndSummary = async () => {
    try {
      const [revRes, sumRes] = await Promise.all([
        getReviewsByMedicine(id, 0, 50),
        getMedicineRatingSummary(id),
      ]);
      setReviews(revRes.data.content);
      setSummary(sumRes.data);
    } catch (err) {}
  };

  useEffect(() => {
    const initPage = async () => {
      setLoading(true);
      try {
        const medRes = await getMedicineById(id);
        setMedicine(medRes.data);
        await fetchReviewsAndSummary();

        if (user) {
          const statusRes = await getMyReviewStatus(id);
          setStatus(statusRes.data);
        }
      } catch (err) {
        setError('Failed to load reviews.');
      } finally {
        setLoading(false);
      }
    };

    initPage();
  }, [id, user]);

  const handleReviewSubmit = async (reviewData) => {
    setSubmitting(true);
    setError('');
    try {
      await createReview(id, reviewData);
      setShowForm(false);
      setStatus((prev) => ({ ...prev, hasReviewed: true }));
      await fetchReviewsAndSummary();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewDelete = async (reviewId) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    try {
      await deleteReview(reviewId);
      setStatus((prev) => ({ ...prev, hasReviewed: false }));
      await fetchReviewsAndSummary();
    } catch (err) {}
  };

  if (loading) return <div className="admin-loading"><div className="loading-spinner" /><p>Loading Reviews...</p></div>;
  if (!medicine) return <div className="admin-error">Medicine not found.</div>;

  return (
    <div className="medicine-reviews-page">
      <div className="page-header">
        <Link to={`/medicines/${id}`} className="btn-secondary no-print" style={{ marginBottom: '1rem', display: 'inline-block' }}>
          ← Back to Product
        </Link>
        <h1 className="page-title">{medicine.medicineName} Reviews</h1>
        <p className="page-subtitle">What our verified buyers are saying</p>
      </div>

      {error && <div className="form-error">{error}</div>}

      <div className="reviews-layout">
        {/* Rating Summary Widget */}
        {summary && (
          <div className="rating-summary-widget glassmorphism-card">
            <h3>Customer Ratings</h3>
            <div className="overall-rating-section">
              <span className="avg-num">{summary.averageRating || '0.0'}</span>
              <RatingStars rating={summary.averageRating} size="1.5rem" />
              <span className="total-count">{summary.totalReviews || 0} reviews</span>
            </div>

            <div className="rating-distribution-list">
              {summary.ratingDistribution &&
                Object.entries(summary.ratingDistribution)
                  .reverse()
                  .map(([star, count]) => {
                    const pct = summary.totalReviews > 0 ? (count / summary.totalReviews) * 100 : 0;
                    return (
                      <div key={star} className="rating-dist-row">
                        <span className="star-num">{star} ★</span>
                        <div className="bar-track">
                          <div className="bar-fill" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="dist-count">{count}</span>
                      </div>
                    );
                  })}
            </div>

            {user && status.isVerifiedPurchaser && !status.hasReviewed && !showForm && (
              <button className="btn-primary" onClick={() => setShowForm(true)} style={{ marginTop: '1.5rem', width: '100%' }}>
                Write a Review
              </button>
            )}

            {user && !status.isVerifiedPurchaser && (
              <div className="info-box warning" style={{ marginTop: '1.5rem' }}>
                ℹ️ Only verified purchasers can review this item.
              </div>
            )}
          </div>
        )}

        {/* Reviews List & Write Form */}
        <div className="reviews-list-section">
          {showForm && (
            <div style={{ marginBottom: '1.5rem' }}>
              <ReviewForm
                onSubmit={handleReviewSubmit}
                onCancel={() => setShowForm(false)}
                disabled={submitting}
              />
            </div>
          )}

          <div className="reviews-feed">
            {reviews.length === 0 ? (
              <div className="empty-state glassmorphism-card">
                <p>No reviews yet for this product. Be the first to buy and share your experience!</p>
              </div>
            ) : (
              reviews.map((rev) => (
                <ReviewCard
                  key={rev.id}
                  review={rev}
                  currentUserId={user?.id}
                  onDelete={handleReviewDelete}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MedicineReviewsPage;
