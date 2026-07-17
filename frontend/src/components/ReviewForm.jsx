import React, { useState, useEffect } from 'react';
import RatingStars from './RatingStars';

const ReviewForm = ({ review = null, onSubmit, onCancel }) => {
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (review) {
      setRating(review.rating);
      setTitle(review.title || '');
      setContent(review.review || '');
    }
  }, [review]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (rating < 1 || rating > 5) {
      setError('Rating must be between 1 and 5 stars.');
      return;
    }
    onSubmit({ rating, title, review: content });
  };

  return (
    <form onSubmit={handleSubmit} className="review-form glassmorphism-card">
      <h3>{review ? 'Edit Review' : 'Write a Review'}</h3>
      {error && <div className="form-error">{error}</div>}

      <div className="form-group">
        <label>Your Rating</label>
        <div style={{ marginTop: '0.25rem' }}>
          <RatingStars rating={rating} onRatingChange={setRating} size="1.75rem" />
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="review-title">Review Title</label>
        <input
          id="review-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Summarize your experience..."
          maxLength={200}
        />
      </div>

      <div className="form-group">
        <label htmlFor="review-content">Detailed Review</label>
        <textarea
          id="review-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What did you think of this medicine? How was it packaged?"
          maxLength={2000}
          rows={4}
          required
        />
      </div>

      <div className="form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-primary">
          Submit Review
        </button>
      </div>
    </form>
  );
};

export default ReviewForm;
