import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { HeartPulse } from 'lucide-react';

const AuthLayout = () => {
  return (
    <div className="min-h-screen relative flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-slate-50 overflow-hidden">
      {/* Dynamic Background Blur Shapes */}
      <div className="absolute top-0 left-0 w-full h-full noise-overlay opacity-50 z-0"></div>
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-brand-300/20 blur-[100px] -z-10 animate-pulse-subtle"></div>
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[600px] h-[600px] rounded-full bg-heal-300/15 blur-[120px] -z-10 animate-pulse-subtle" style={{ animationDelay: '1s' }}></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 mb-8">
        <Link to="/" className="flex items-center justify-center gap-3 group">
          <div className="w-14 h-14 rounded-[1.25rem] bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white shadow-xl shadow-brand-500/30 group-hover:scale-105 transition-all duration-300">
            <HeartPulse className="w-7 h-7" />
          </div>
          <span className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
            PharmaCare <span className="text-brand-500">AI</span>
          </span>
        </Link>
      </div>

      <div className="mt-2 sm:mx-auto sm:w-full sm:max-w-lg relative z-10 px-4 sm:px-0">
        <div className="glass-panel p-8 sm:p-12 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-white/80">
          <Outlet />
        </div>
      </div>

      <div className="mt-12 text-center text-xs font-semibold text-slate-400 relative z-10 flex flex-col items-center gap-2">
        <div className="flex items-center gap-1.5 justify-center">
          <div className="w-2 h-2 rounded-full bg-heal-500 animate-pulse"></div>
          Bank-grade 256-bit SSL encryption active
        </div>
        &copy; {new Date().getFullYear()} PharmaCare AI. All rights reserved.
      </div>
    </div>
  );
};

export default AuthLayout;
