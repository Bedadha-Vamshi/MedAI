import React from 'react';
import { AlertTriangle, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

const ErrorPage = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="glassmorphism-card text-center" style={{ maxWidth: '400px', padding: '3rem' }}>
        <div className="w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-8 h-8 text-amber-500" />
        </div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '0.75rem' }}>Something Went Wrong</h2>
        <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: '1.6', marginBottom: '2rem' }}>
          An unexpected error occurred in our system. Our developers have been notified and are resolving it.
        </p>
        <Link to="/" className="w-full py-3 bg-brand-500 text-white font-bold rounded-2xl hover:bg-brand-600 transition-all flex items-center justify-center gap-2" style={{ textDecoration: 'none' }}>
          <Home className="w-4 h-4" /> Back to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default ErrorPage;
