import React from 'react';

const SUGGESTIONS = [
  'Show what is in my cart',
  'Where is my order?',
  'Has my prescription been approved?',
  'Compare Crocin and Dolo',
  'Alternative for Dolo 650',
  'Can I take Ibuprofen with Paracetamol?',
  'Which coupon should I use?',
  'Help! I have headache and fever',
];

const SuggestionChips = ({ onSelect }) => {
  return (
    <div className="suggestion-chips-container">
      {SUGGESTIONS.map((s, idx) => (
        <button
          key={idx}
          type="button"
          onClick={() => onSelect(s)}
          className="suggestion-chip"
        >
          {s}
        </button>
      ))}
    </div>
  );
};

export default SuggestionChips;
