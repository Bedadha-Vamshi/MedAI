import React from 'react';

const RatingStars = ({ rating = 0, max = 5, onRatingChange = null, size = '1.25rem' }) => {
  const stars = Array.from({ length: max }, (_, i) => i + 1);

  return (
    <div className="rating-stars" style={{ display: 'inline-flex', gap: '0.25rem' }}>
      {stars.map((star) => {
        const isFilled = star <= rating;
        return (
          <span
            key={star}
            onClick={() => onRatingChange && onRatingChange(star)}
            style={{
              fontSize: size,
              cursor: onRatingChange ? 'pointer' : 'default',
              color: isFilled ? '#f59e0b' : '#334155',
              transition: 'color 0.2s ease, transform 0.1s ease',
            }}
            className={`star-icon ${onRatingChange ? 'interactive' : ''}`}
          >
            ★
          </span>
        );
      })}
    </div>
  );
};

export default RatingStars;
