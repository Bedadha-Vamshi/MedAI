import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import { searchMedicines, getActiveCategories } from '../services/medicineService';
import MedicineGrid from '../components/MedicineGrid';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';

import { saveSearchKeyword } from '../services/searchHistoryService';

const SORT_OPTIONS = [
  { value: 'createdAt,desc', label: 'Newest First' },
  { value: 'createdAt,asc', label: 'Oldest First' },
  { value: 'medicineName,asc', label: 'Name: A–Z' },
  { value: 'medicineName,desc', label: 'Name: Z–A' },
  { value: 'price,asc', label: 'Price: Low to High' },
  { value: 'price,desc', label: 'Price: High to Low' },
];

const MedicinesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [medicines, setMedicines] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  // Filter & pagination state from URL
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [categoryId, setCategoryId] = useState(searchParams.get('categoryId') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [prescriptionRequired, setPrescriptionRequired] = useState(searchParams.get('prescriptionRequired') || '');
  const [inStock, setInStock] = useState(searchParams.get('inStock') === 'true');
  const [sort, setSort] = useState(searchParams.get('sort') || 'createdAt,desc');
  const [page, setPage] = useState(parseInt(searchParams.get('page') || '0'));

  useEffect(() => {
    getActiveCategories().then(res => setCategories(res.data)).catch(() => {});
  }, []);

  const fetchMedicines = useCallback(async () => {
    setLoading(true);
    const [sortBy, sortDir] = sort.split(',');
    const params = { page, size: 12, sortBy, sortDir };
    if (keyword) params.keyword = keyword;
    if (categoryId) params.categoryId = categoryId;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;
    if (prescriptionRequired !== '') params.prescriptionRequired = prescriptionRequired;
    if (inStock) params.inStock = true;

    try {
      const res = await searchMedicines(params);
      setMedicines(res.data.content);
      setTotalPages(res.data.totalPages);
      setTotalElements(res.data.totalElements);
    } catch (e) {
      setMedicines([]);
    } finally {
      setLoading(false);
    }
  }, [keyword, categoryId, minPrice, maxPrice, prescriptionRequired, inStock, sort, page]);

  useEffect(() => { fetchMedicines(); }, [fetchMedicines]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (keyword.trim()) {
      saveSearchKeyword(keyword.trim()).catch(() => {});
    }
    setPage(0);
  };

  const clearFilters = () => {
    setKeyword(''); setCategoryId(''); setMinPrice(''); setMaxPrice('');
    setPrescriptionRequired(''); setInStock(false); setSort('createdAt,desc'); setPage(0);
  };

  const hasFilters = keyword || categoryId || minPrice || maxPrice || prescriptionRequired !== '' || inStock;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900">Medicine Catalog</h1>
        <p className="text-slate-500 mt-1">
          {totalElements > 0 ? `Showing ${totalElements} medicines` : 'Browse our complete medicine inventory'}
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* ── Sidebar Filters ── */}
        <aside className={`lg:w-64 flex-shrink-0 ${showFilters ? 'block' : 'hidden lg:block'}`}>
          <div className="glass-panel rounded-3xl p-6 sticky top-24 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900">Filters</h3>
              {hasFilters && (
                <button onClick={clearFilters} className="text-xs text-red-500 hover:text-red-600 font-medium flex items-center gap-1">
                  <X className="w-3 h-3" /> Clear all
                </button>
              )}
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Category</label>
              <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                <label className="flex items-center gap-2 cursor-pointer text-sm text-slate-600 hover:text-brand-600 py-1">
                  <input type="radio" name="cat" checked={!categoryId} onChange={() => { setCategoryId(''); setPage(0); }} className="text-brand-500" />
                  All Categories
                </label>
                {categories.map(cat => (
                  <label key={cat.id} className="flex items-center gap-2 cursor-pointer text-sm text-slate-600 hover:text-brand-600 py-1">
                    <input type="radio" name="cat" checked={String(categoryId) === String(cat.id)} onChange={() => { setCategoryId(cat.id); setPage(0); }} className="text-brand-500" />
                    {cat.name}
                  </label>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Price Range ($)</label>
              <div className="flex items-center gap-2">
                <input type="number" min="0" placeholder="Min" value={minPrice} onChange={e => { setMinPrice(e.target.value); setPage(0); }}
                  className="w-full px-3 py-2 text-sm bg-white/70 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all" />
                <span className="text-slate-400 text-xs">–</span>
                <input type="number" min="0" placeholder="Max" value={maxPrice} onChange={e => { setMaxPrice(e.target.value); setPage(0); }}
                  className="w-full px-3 py-2 text-sm bg-white/70 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all" />
              </div>
            </div>

            {/* Prescription */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Prescription</label>
              <select value={prescriptionRequired} onChange={e => { setPrescriptionRequired(e.target.value); setPage(0); }}
                className="w-full px-3 py-2 text-sm bg-white/70 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all cursor-pointer">
                <option value="">All Medicines</option>
                <option value="false">No Prescription</option>
                <option value="true">Prescription Required</option>
              </select>
            </div>

            {/* In Stock */}
            <div className="flex items-center gap-2">
              <input id="inStock" type="checkbox" checked={inStock} onChange={e => { setInStock(e.target.checked); setPage(0); }}
                className="h-4 w-4 rounded text-brand-500 border-slate-300 focus:ring-brand-500/20 cursor-pointer" />
              <label htmlFor="inStock" className="text-sm font-medium text-slate-700 cursor-pointer">In Stock Only</label>
            </div>
          </div>
        </aside>

        {/* ── Main Content ── */}
        <div className="flex-1 min-w-0">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-6">
            <form onSubmit={handleSearch} className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={keyword}
                onChange={e => setKeyword(e.target.value)}
                placeholder="Search by name, generic name, or manufacturer..."
                className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
              />
            </form>

            <div className="flex items-center gap-2 flex-shrink-0">
              <button onClick={() => setShowFilters(!showFilters)} className="lg:hidden flex items-center gap-2 px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-all">
                <SlidersHorizontal className="w-4 h-4" /> Filters
              </button>
              <select value={sort} onChange={e => { setSort(e.target.value); setPage(0); }}
                className="px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm text-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 cursor-pointer transition-all">
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>

          {/* Grid */}
          {!loading && medicines.length === 0 ? (
            <EmptyState title="No medicines found" description="Try changing your search terms or clearing filters." />
          ) : (
            <>
              <MedicineGrid medicines={medicines} loading={loading} skeletonCount={12} />
              <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default MedicinesPage;
