import React from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { HeartPulse, User, LogOut, ShieldAlert, ShoppingCart, Heart, Package, FileText, CreditCard } from 'lucide-react';
import FloatingAIWidget from '../components/FloatingAIWidget';

const MainLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="flex flex-col min-h-screen">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/70 backdrop-blur-xl border-b border-white/50 shadow-sm" style={{ WebkitBackdropFilter: 'blur(24px)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            {/* Logo */}
            <div className="flex-shrink-0">
              <Link to="/" className="flex items-center gap-3 font-extrabold text-2xl text-slate-900 group">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white shadow-lg shadow-brand-500/20 group-hover:scale-105 transition-all">
                  <HeartPulse className="w-6 h-6" />
                </div>
                <span className="bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                  PharmaCare <span className="text-brand-500">AI</span>
                </span>
              </Link>
            </div>

            {/* Navigation links */}
            <nav className="hidden md:flex space-x-1 lg:space-x-2 text-sm font-semibold text-slate-600">
              <Link
                to="/"
                className={`px-4 py-2 rounded-xl transition-all duration-200 ${
                  isActive('/') ? 'bg-brand-50 text-brand-600' : 'hover:bg-slate-100/80 hover:text-slate-900'
                }`}
              >
                Home
              </Link>
              <Link
                to="/medicines"
                className={`px-4 py-2 rounded-xl transition-all duration-200 ${
                  isActive('/medicines') ? 'bg-brand-50 text-brand-600' : 'hover:bg-slate-100/80 hover:text-slate-900'
                }`}
              >
                Medicines
              </Link>
              {user && (
                <>
                  <Link
                    to="/ai"
                    className={`px-4 py-2 rounded-xl transition-all duration-200 ${
                      isActive('/ai') ? 'bg-brand-50 text-brand-600' : 'hover:bg-slate-100/80 hover:text-slate-900'
                    }`}
                  >
                    AI Assistant
                  </Link>
                  {user.role === 'ADMIN' && (
                    <>
                      <div className="w-px h-6 bg-slate-200 my-auto mx-2" />
                      <Link to="/admin/medicines" className={`px-4 py-2 rounded-xl transition-all duration-200 ${isActive('/admin/medicines') ? 'bg-red-50 text-red-600' : 'hover:bg-slate-100/80 hover:text-slate-900'}`}>
                        Manage
                      </Link>
                      <Link to="/admin/categories" className={`px-4 py-2 rounded-xl transition-all duration-200 ${isActive('/admin/categories') ? 'bg-red-50 text-red-600' : 'hover:bg-slate-100/80 hover:text-slate-900'}`}>
                        Categories
                      </Link>
                      <Link to="/admin/prescriptions" className={`px-4 py-2 rounded-xl transition-all duration-200 ${isActive('/admin/prescriptions') ? 'bg-red-50 text-red-600' : 'hover:bg-slate-100/80 hover:text-slate-900'}`}>
                        Rx Queue
                      </Link>
                      <span className="inline-flex items-center px-2 py-0.5 ml-2 rounded text-xs font-bold bg-red-100 text-red-700 uppercase tracking-wide">
                        Admin
                      </span>
                    </>
                  )}
                  {user.role === 'MANAGER' && (
                    <span className="inline-flex items-center px-2 py-0.5 ml-2 rounded text-xs font-bold bg-amber-100 text-amber-700 uppercase tracking-wide">
                      Manager
                    </span>
                  )}
                </>
              )}
            </nav>

            {/* CTA Buttons / Profile controls */}
            <div className="flex items-center gap-2 lg:gap-3">
              {user ? (
                <div className="flex items-center gap-1 sm:gap-2">
                  <Link to="/wishlist" className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 hover:bg-red-50 hover:text-red-500 transition-all" title="Wishlist">
                    <Heart className="w-5 h-5" />
                  </Link>
                  <Link to="/cart" className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 hover:bg-brand-50 hover:text-brand-600 transition-all" title="Cart">
                    <ShoppingCart className="w-5 h-5" />
                  </Link>
                  <div className="w-px h-6 bg-slate-200 mx-1 hidden sm:block"></div>
                  <Link
                    to="/profile"
                    className="flex items-center gap-2.5 text-sm font-bold text-slate-700 px-3 py-1.5 rounded-xl hover:bg-slate-100 transition-all duration-200"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-100 to-heal-100 text-brand-600 flex items-center justify-center border border-brand-200 shadow-sm">
                      <User className="w-4 h-4" />
                    </div>
                    <span className="hidden lg:inline">
                      {user.firstName}
                    </span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 hover:bg-red-50 hover:text-red-600 transition-all ml-1"
                    title="Log Out"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Link
                    to="/login"
                    className="text-sm font-bold text-slate-600 hover:text-slate-900 px-5 py-2.5 rounded-xl hover:bg-slate-100 transition-all"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="text-sm font-bold text-white bg-brand-500 hover:bg-brand-600 px-6 py-2.5 rounded-xl shadow-lg shadow-brand-500/25 hover:shadow-brand-500/40 hover:-translate-y-0.5 transition-all duration-200"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow flex flex-col relative z-10">
        <Outlet />
      </main>

      {/* Premium Footer */}
      <footer className="bg-slate-900 text-slate-400 relative z-10 overflow-hidden">
        {/* Glow effect */}
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-brand-500/50 to-transparent"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 lg:gap-8">
            <div className="md:col-span-2 pr-8">
              <span className="flex items-center gap-3 font-extrabold text-2xl text-white mb-6">
                <div className="w-10 h-10 rounded-2xl bg-brand-500/20 flex items-center justify-center">
                  <HeartPulse className="w-6 h-6 text-brand-400" />
                </div>
                PharmaCare AI
              </span>
              <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
                Next-generation enterprise pharmaceutical hub. Powered by intelligent clinical routing and secure authorization systems.
              </p>
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest mb-6">Platform</h3>
              <ul className="space-y-4 text-sm font-medium">
                <li><Link to="/" className="text-slate-400 hover:text-brand-400 transition-colors flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-brand-500/50"></div> Landing Hub</Link></li>
                <li><Link to="/medicines" className="text-slate-400 hover:text-brand-400 transition-colors flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-brand-500/50"></div> Pharmacy Catalog</Link></li>
                <li><a href="http://localhost:8080/swagger-ui/index.html" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-brand-400 transition-colors flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-brand-500/50"></div> Developer API</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest mb-6">Security Roles</h3>
              <ul className="space-y-4 text-sm">
                <li><span className="inline-flex px-2.5 py-1 rounded-md bg-brand-500/10 text-brand-400 font-mono text-xs border border-brand-500/20">PATIENT (USER)</span></li>
                <li><span className="inline-flex px-2.5 py-1 rounded-md bg-heal-500/10 text-heal-400 font-mono text-xs border border-heal-500/20">STORE MANAGER</span></li>
                <li><span className="inline-flex px-2.5 py-1 rounded-md bg-red-500/10 text-red-400 font-mono text-xs border border-red-500/20">SYSTEM ADMIN</span></li>
              </ul>
            </div>
          </div>
          <div className="mt-16 pt-8 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-medium text-slate-500">
            <div>
              &copy; {new Date().getFullYear()} PharmaCare AI. Built using React 19 & Spring Boot 3.
            </div>
            <div className="flex gap-6">
              <a href="#" className="hover:text-slate-300 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-slate-300 transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
      {user && <FloatingAIWidget />}
    </div>
  );
};

export default MainLayout;
