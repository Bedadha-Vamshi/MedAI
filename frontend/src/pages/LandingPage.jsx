import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Shield, Key, Users, Cpu, CheckCircle2, ArrowRight, Search,
         HeartPulse, Star, Pill, Stethoscope, Activity, FlaskConical,
         Wind, Apple } from 'lucide-react';
import { getFeaturedMedicines, getActiveCategories } from '../services/medicineService';
import MedicineCard from '../components/MedicineCard';

const categoryIcons = {
  'Antibiotics': <Pill className="w-6 h-6" />,
  'Pain Relief': <Activity className="w-6 h-6" />,
  'Vitamins & Supplements': <Apple className="w-6 h-6" />,
  'Antidiabetics': <FlaskConical className="w-6 h-6" />,
  'Cardiovascular': <HeartPulse className="w-6 h-6" />,
  'Dermatology': <Star className="w-6 h-6" />,
  'Respiratory': <Wind className="w-6 h-6" />,
  'Gastrointestinal': <Stethoscope className="w-6 h-6" />,
};

const healthTips = [
  { title: 'Stay Hydrated', tip: 'Drink at least 8 glasses of water daily to maintain optimal body function and flush out toxins.' },
  { title: 'Regular Exercise', tip: '30 minutes of moderate exercise daily reduces the risk of chronic diseases by up to 50%.' },
  { title: 'Take Medicines on Time', tip: 'Consistent medicine schedules improve efficacy and reduce the risk of complications.' },
  { title: 'Annual Health Checkups', tip: 'Regular preventive screenings detect potential health issues before they become critical.' },
];

const LandingPage = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    getFeaturedMedicines()
      .then(res => setFeatured(res.data))
      .catch(() => {})
      .finally(() => setLoadingFeatured(false));

    getActiveCategories()
      .then(res => setCategories(res.data))
      .catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/medicines?keyword=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  return (
    <div className="relative overflow-x-hidden bg-slate-50">

      {/* ── Hero Section ────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-brand-900 to-slate-900 text-white">
        {/* Background decoration */}
        <div className="absolute inset-0 medical-gradient-glow opacity-30"></div>
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-brand-500/20 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full bg-heal-500/10 blur-3xl"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 text-center">
          <div className="animate-fade-in">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold bg-white/10 border border-white/20 text-brand-200 mb-8">
              <span className="w-2 h-2 rounded-full bg-heal-400 animate-ping"></span>
              Now Live — Phase 2 Medicine Management
            </span>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-none mb-6">
              Your Trusted
              <span className="block bg-gradient-to-r from-brand-400 to-heal-400 bg-clip-text text-transparent">
                Digital Pharmacy
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto font-light leading-relaxed mb-10">
              Access thousands of verified medicines, explore categories, and manage your health needs — all secured with enterprise-grade authentication.
            </p>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="max-w-xl mx-auto">
              <div className="relative flex items-center bg-white/10 border border-white/20 backdrop-blur-md rounded-2xl overflow-hidden focus-within:ring-2 focus-within:ring-brand-400 focus-within:border-transparent transition-all">
                <Search className="absolute left-4 text-slate-400 w-5 h-5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search medicines by name, generic, or manufacturer..."
                  className="flex-1 bg-transparent px-4 py-4 pl-12 text-white placeholder-slate-400 text-sm focus:outline-none"
                />
                <button type="submit"
                  className="m-2 px-5 py-2.5 bg-brand-500 hover:bg-brand-400 text-white text-sm font-semibold rounded-xl transition-all duration-200 flex-shrink-0">
                  Search
                </button>
              </div>
            </form>

            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Link to="/medicines"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-slate-900 font-semibold rounded-2xl hover:bg-slate-100 transition-all duration-200 shadow-lg">
                Browse All Medicines <ArrowRight className="w-4 h-4" />
              </Link>
              {!user && (
                <Link to="/register"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-transparent border border-white/30 hover:bg-white/10 text-white font-semibold rounded-2xl transition-all duration-200">
                  Create Free Account
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 60L1440 60L1440 0C1200 50 960 70 720 40C480 10 240 50 0 0L0 60Z" fill="#f8fafc"/>
          </svg>
        </div>
      </section>

      {/* ── Popular Categories ──────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold text-slate-900 mb-3">Browse by Category</h2>
          <p className="text-slate-500 max-w-xl mx-auto">Explore our curated pharmacy categories — from antibiotics to wellness supplements.</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {categories.slice(0, 8).map((cat, idx) => (
            <Link key={cat.id} to={`/medicines?categoryId=${cat.id}`}
              className="group glass-panel rounded-2xl p-5 flex flex-col items-center gap-3 hover:shadow-lg hover:border-brand-200 hover:-translate-y-1 transition-all duration-300 text-center">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors duration-200 ${
                idx % 2 === 0 ? 'bg-brand-50 text-brand-500 group-hover:bg-brand-100' : 'bg-heal-50 text-heal-600 group-hover:bg-heal-100'
              }`}>
                {categoryIcons[cat.name] || <Pill className="w-6 h-6" />}
              </div>
              <div>
                <p className="font-semibold text-slate-800 text-sm group-hover:text-brand-600 transition-colors">{cat.name}</p>
                <p className="text-xs text-slate-400 mt-0.5">{cat.medicineCount} medicines</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Featured Medicines ──────────────────────────── */}
      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl font-extrabold text-slate-900 mb-1">Featured Medicines</h2>
              <p className="text-slate-500">Our latest additions — trusted, verified, and ready.</p>
            </div>
            <Link to="/medicines"
              className="hidden sm:inline-flex items-center gap-2 text-sm font-semibold text-brand-500 hover:text-brand-600 transition-colors">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loadingFeatured ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-3xl overflow-hidden animate-pulse">
                  <div className="h-48 bg-slate-100"></div>
                  <div className="p-5 space-y-2">
                    <div className="h-3 w-16 bg-slate-100 rounded"></div>
                    <div className="h-4 w-3/4 bg-slate-100 rounded"></div>
                    <div className="h-8 bg-slate-50 rounded mt-4"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : featured.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featured.slice(0, 4).map((m) => <MedicineCard key={m.id} medicine={m} />)}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400">
              <Pill className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p>No medicines added yet. Log in as Admin to add medicines.</p>
            </div>
          )}
        </div>
      </section>

      {/* ── Best Sellers / More Featured ───────────────── */}
      {featured.length > 4 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl font-extrabold text-slate-900 mb-1">Best Sellers</h2>
              <p className="text-slate-500">Top-rated and most purchased medicines on the platform.</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.slice(4).map((m) => <MedicineCard key={m.id} medicine={m} />)}
          </div>
        </section>
      )}

      {/* ── Health Tips ─────────────────────────────────── */}
      <section className="bg-gradient-to-br from-brand-50 to-heal-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-slate-900 mb-3">Health & Wellness Tips</h2>
            <p className="text-slate-500 max-w-xl mx-auto">Small daily habits lead to lifelong health. Here are our expert recommendations.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {healthTips.map((tip, idx) => (
              <div key={idx} className="glass-panel rounded-3xl p-6 hover:shadow-md transition-all duration-300">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${
                  idx % 2 === 0 ? 'bg-brand-100 text-brand-600' : 'bg-heal-100 text-heal-600'
                }`}>
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 mb-2">{tip.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{tip.tip}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Call to Action ──────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="glass-panel-dark rounded-[2rem] p-10 sm:p-16 relative overflow-hidden text-center">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-600/40 to-heal-600/20 rounded-[2rem]"></div>
          <div className="relative z-10">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
              Ready to Manage Your Health Smarter?
            </h2>
            <p className="text-slate-300 max-w-xl mx-auto mb-8 leading-relaxed">
              Join thousands of patients using PharmaCare AI for secure, intelligent pharmaceutical access.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/medicines"
                className="px-8 py-3.5 bg-brand-500 hover:bg-brand-400 text-white font-semibold rounded-2xl shadow-lg transition-all duration-200">
                Explore Medicines
              </Link>
              {!user && (
                <Link to="/register"
                  className="px-8 py-3.5 bg-white/10 border border-white/20 hover:bg-white/20 text-white font-semibold rounded-2xl transition-all duration-200">
                  Sign Up Free
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Newsletter ──────────────────────────────────── */}
      <section className="bg-white py-16 border-t border-slate-100">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-extrabold text-slate-900 mb-2">Stay Updated with Health News</h2>
          <p className="text-slate-400 text-sm mb-8">Subscribe to get the latest medicine updates, health tips, and platform news delivered to your inbox.</p>
          {subscribed ? (
            <div className="flex items-center justify-center gap-2 text-heal-600 font-semibold">
              <CheckCircle2 className="w-5 h-5" /> Thanks for subscribing!
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-3 max-w-md mx-auto">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="medical-input flex-1"
              />
              <button
                onClick={() => { if (email) setSubscribed(true); }}
                className="px-6 py-3 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-2xl transition-all duration-200 whitespace-nowrap">
                Subscribe
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
