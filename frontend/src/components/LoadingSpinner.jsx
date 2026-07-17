import React from 'react';
import { HeartPulse } from 'lucide-react';

const LoadingSpinner = ({ size = 'md', text = 'Loading...' }) => {
  const sizes = { sm: 'w-6 h-6', md: 'w-12 h-12', lg: 'w-20 h-20' };
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-5">
      <div className="relative">
        {/* Outer ring */}
        <div className={`${sizes[size]} rounded-full border-4 border-brand-100 border-t-brand-500 animate-spin`} />
        {/* Inner pulse */}
        <div className="absolute inset-0 flex items-center justify-center">
          <HeartPulse className="w-5 h-5 text-brand-400 animate-pulse" />
        </div>
      </div>
      {text && (
        <div className="flex flex-col items-center gap-1">
          <p className="text-sm font-semibold text-slate-700">{text}</p>
          <div className="flex gap-1">
            {[0, 1, 2].map(i => (
              <div
                key={i}
                className="w-1.5 h-1.5 rounded-full bg-brand-400"
                style={{ animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite` }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default LoadingSpinner;
