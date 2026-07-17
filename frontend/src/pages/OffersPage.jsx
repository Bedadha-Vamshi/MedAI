import React, { useEffect, useState } from 'react';
import { getActiveOffers } from '../services/offerService';

const OffersPage = () => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getActiveOffers()
      .then((res) => setOffers(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="admin-loading"><div className="loading-spinner" /><p>Loading Offers...</p></div>;

  return (
    <div className="offers-page container-layout" style={{ padding: '2rem 1rem' }}>
      <div className="page-header" style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1 className="page-title" style={{ fontSize: '2.5rem', fontWeight: '800' }}>Active Deals & Special Offers</h1>
        <p className="page-subtitle" style={{ fontSize: '1.1rem', color: '#94a3b8' }}>Grab the best discounts on healthcare products and essential medicines</p>
      </div>

      {offers.length === 0 ? (
        <div className="empty-state glassmorphism-card" style={{ padding: '3rem', textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
          <p style={{ color: '#94a3b8' }}>No active offers at the moment. Check back soon for exciting discounts!</p>
        </div>
      ) : (
        <div className="offers-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '2rem' }}>
          {offers.map((offer) => (
            <div key={offer.id} className="offer-card glassmorphism-card hover-glow" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              {offer.bannerImage && (
                <div className="offer-image-wrapper" style={{ height: '200px', overflow: 'hidden' }}>
                  <img src={offer.bannerImage} alt={offer.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              )}
              <div className="offer-body" style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <h3 className="offer-title" style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem', color: '#f8fafc' }}>{offer.title}</h3>
                <p className="offer-desc" style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '1.5rem', flex: 1 }}>{offer.description}</p>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '1rem' }}>
                  {offer.discountPercentage && (
                    <span className="discount-tag" style={{ background: '#ef4444', color: '#fff', padding: '0.25rem 0.75rem', borderRadius: '12px', fontSize: '0.85rem', fontWeight: 'bold' }}>
                      {parseFloat(offer.discountPercentage).toFixed(0)}% OFF
                    </span>
                  )}
                  {offer.endDate && (
                    <span className="expiry" style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      Ends: {new Date(offer.endDate).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OffersPage;
