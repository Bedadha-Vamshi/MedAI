import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, Home } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-md animate-slide-up">
        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-2xl bg-brand-50 border border-brand-100 text-brand-500 mb-6 shadow-sm">
          <HelpCircle className="w-9 h-9" />
        </div>
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">404 - Page Not Found</h1>
        <p className="mt-4 text-sm text-slate-500 leading-relaxed">
          The pharmacy module or dashboard path you are looking for does not exist. It may have been relocated or is scheduled for Phase 2.
        </p>
        <div className="mt-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-brand-500 hover:bg-brand-600 text-white font-medium rounded-2xl shadow-md shadow-brand-500/10 hover:shadow-lg transition-all duration-200"
          >
            <Home className="w-4 h-4" /> Back to Dashboard Hub
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
