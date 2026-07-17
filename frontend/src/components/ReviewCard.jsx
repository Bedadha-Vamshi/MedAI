import React from 'react';
import RatingStars from './RatingStars';

const ReviewCard = ({ review, currentUserId, onEdit, onDelete }) => {
  const isOwner = currentUserId === review.userId;

  return (
    <div className="review-card glassmorphism-card">
      <div className="review-header">
        <div>
          <h4 className="reviewer-name">{review.userName}</h4>
          <div className="review-meta">
            <RatingStars rating={review.rating} size="1rem" />
            <span className="review-date">
              {new Date(review.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>
        
        {review.verifiedPurchase && (
          <span className="verified-badge">
            ✓ Verified Purchase
          </span>
        )}
      </div>

      {review.title && <h5 className="review-title">{review.title}</h5>}
      <p className="review-content">{review.review}</p>

      {isOwner && (
        <div className="review-actions">
          <button className="btn-action edit" onClick={() => onEdit(review)}>
            ✏️ Edit
          </button>
          <button className="btn-action delete" onClick={() => onDelete(review.id)}>
            🗑️ Delete
          </button>
        </div>
      )}
    </div>
  );
};

export default ReviewCard;
