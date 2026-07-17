import React, { useState, useEffect } from 'react';
import { getActiveOffers } from '../services/offerService';

const OfferBanner = () => {
  const [offers, setOffers] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);

  useEffect(() => {
    getActiveOffers()
      .then((res) => setOffers(res.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (offers.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % offers.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [offers]);

  if (offers.length === 0) return null;

  const current = offers[currentIdx];

  return (
    <div className="offer-banner-container glassmorphism-card">
      <div className="offer-banner-content">
        <div className="offer-badge">🔥 SPECIAL OFFER</div>
        <h2 className="offer-banner-title">{current.title}</h2>
        <p className="offer-banner-desc">{current.description}</p>
        {current.discountPercentage && (
          <div className="offer-discount">
            Save {parseFloat(current.discountPercentage).toFixed(0)}% OFF
          </div>
        )}
      </div>
      {current.bannerImage && (
        <div className="offer-banner-image">
          <img src={current.bannerImage} alt={current.title} />
        </div>
      )}
    </div>
  );
};

export default OfferBanner;
