import React from 'react';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const EmptyCartState = ({ title = 'Your cart is empty', description = 'Add medicines to your cart to begin checkout.' }) => (
  <div className="flex flex-col items-center justify-center py-24 px-8 text-center">
    {/* Illustration */}
    <div className="relative mb-8">
      <div className="w-32 h-32 rounded-full bg-gradient-to-br from-brand-50 to-heal-50 flex items-center justify-center shadow-inner">
        <ShoppingBag className="w-14 h-14 text-brand-300" />
      </div>
      {/* Floating dots */}
      <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-brand-100 animate-bounce" style={{ animationDelay: '0.1s' }} />
      <div className="absolute -bottom-1 -left-3 w-4 h-4 rounded-full bg-heal-100 animate-bounce" style={{ animationDelay: '0.3s' }} />
    </div>
    
    <h2 className="text-2xl font-extrabold text-slate-900 mb-2">{title}</h2>
    <p className="text-slate-500 max-w-sm mb-8 leading-relaxed">{description}</p>
    
    <Link
      to="/medicines"
      className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-2xl transition-all shadow-lg shadow-brand-500/25 hover:shadow-brand-500/40 hover:-translate-y-0.5"
    >
      Browse Medicines <ArrowRight className="w-4 h-4" />
    </Link>
  </div>
);

export default EmptyCartState;
