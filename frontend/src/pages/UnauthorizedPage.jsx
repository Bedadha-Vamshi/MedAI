import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

const UnauthorizedPage = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-md">
        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-2xl bg-red-50 border border-red-100 text-red-500 mb-6 shadow-sm">
          <ShieldAlert className="w-9 h-9" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Access Restricted</h1>
        <p className="mt-4 text-sm text-slate-500 leading-relaxed">
          You do not have the required authorization permissions to access this page. Please contact your platform administrator if you believe this is in error.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-medium rounded-2xl shadow-sm transition-all duration-200"
          >
            Go to Landing Page
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-2xl shadow-sm transition-all duration-200"
          >
            <ArrowLeft className="w-4 h-4" /> Sign in as Admin
          </Link>
        </div>
      </div>
    </div>
  );
};

export default UnauthorizedPage;
