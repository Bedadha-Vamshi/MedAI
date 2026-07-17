import React, { useEffect, useState } from 'react';
import { getInventory, adjustStock } from '../services/adminService';
import { useAuth } from '../hooks/useAuth';

const ACTION_LABELS = {
  INCREASE: '+ Add Stock',
  DECREASE: '- Remove Stock',
  ADJUST: '≡ Set Exact',
  MARK_OUT_OF_STOCK: '✕ Mark Out of Stock',
  RESTOCK: '↺ Restock',
};

const AdminInventoryPage = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const [inventory, setInventory] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ action: 'INCREASE', quantity: '' });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  const load = async () => {
    try {
      const res = await getInventory();
      setInventory(res.data || []);
    } catch {
      setInventory([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    let data = [...inventory];
    if (filter === 'LOW_STOCK')     data = data.filter(i => i.stockStatus === 'LOW_STOCK');
    if (filter === 'OUT_OF_STOCK')  data = data.filter(i => i.stockStatus === 'OUT_OF_STOCK');
    if (filter === 'IN_STOCK')      data = data.filter(i => i.stockStatus === 'IN_STOCK');
    if (search.trim()) {
      const q = search.toLowerCase();
      data = data.filter(i =>
        i.medicineName?.toLowerCase().includes(q) ||
        i.categoryName?.toLowerCase().includes(q) ||
        i.genericName?.toLowerCase().includes(q)
      );
    }
    setFiltered(data);
  }, [inventory, search, filter]);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const openModal = (medicine) => {
    setModal({ medicine });
    setForm({ action: 'INCREASE', quantity: '' });
  };

  const handleAdjust = async () => {
    if (!modal) return;
    const needsQty = ['INCREASE','DECREASE','ADJUST','RESTOCK'].includes(form.action);
    if (needsQty && (!form.quantity || form.quantity <= 0)) {
      showToast('Please enter a valid quantity.');
      return;
    }
    setSaving(true);
    try {
      await adjustStock({
        medicineId: modal.medicine.id,
        action: form.action,
        quantity: needsQty ? parseInt(form.quantity) : null,
      });
      showToast('✅ Stock updated successfully!');
      setModal(null);
      load();
    } catch (err) {
      showToast('❌ ' + (err.response?.data?.message || 'Failed to update stock.'));
    } finally {
      setSaving(false);
    }
  };

  const counts = {
    total: inventory.length,
    inStock: inventory.filter(i => i.stockStatus === 'IN_STOCK').length,
    low: inventory.filter(i => i.stockStatus === 'LOW_STOCK').length,
    out: inventory.filter(i => i.stockStatus === 'OUT_OF_STOCK').length,
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-4 right-4 bg-slate-800 text-white px-6 py-3 rounded-xl shadow-lg z-50">
          {toast}
        </div>
      )}

      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900">Inventory Management</h1>
        <p className="text-slate-500 mt-1">Monitor and manage medicine stock levels</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { label: 'Total SKUs',    value: counts.total,   color: 'text-blue-500' },
          { label: 'In Stock',      value: counts.inStock, color: 'text-emerald-500' },
          { label: 'Low Stock',     value: counts.low,     color: 'text-amber-500' },
          { label: 'Out of Stock',  value: counts.out,     color: 'text-red-500' },
        ].map(c => (
          <div key={c.label} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col items-center justify-center">
            <div className={`text-4xl font-extrabold mb-2 ${c.color}`}>{c.value}</div>
            <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider">{c.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6 bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
        <input
          className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
          placeholder="🔍 Search by name, category, generic…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="flex gap-2 overflow-x-auto">
          {['ALL','IN_STOCK','LOW_STOCK','OUT_OF_STOCK'].map(f => (
            <button
              key={f}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                filter === f ? 'bg-slate-900 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
              onClick={() => setFilter(f)}
            >
              {f.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-500 rounded-full animate-spin mb-4" />
          <p className="text-slate-500 font-medium">Loading inventory…</p>
        </div>
      ) : (
        <div className="overflow-x-auto bg-white rounded-2xl shadow-sm border border-slate-200">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-semibold">#</th>
                <th className="px-6 py-4 font-semibold">Medicine</th>
                <th className="px-6 py-4 font-semibold">Category</th>
                <th className="px-6 py-4 font-semibold">Available</th>
                <th className="px-6 py-4 font-semibold">Reserved</th>
                <th className="px-6 py-4 font-semibold">Min Stock</th>
                <th className="px-6 py-4 font-semibold">Expiry</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                {isAdmin && <th className="px-6 py-4 font-semibold text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr><td colSpan={isAdmin ? 9 : 8} className="px-6 py-8 text-center text-slate-500">No inventory records found.</td></tr>
              ) : filtered.map((item, idx) => (
                <tr key={item.id} className={`hover:bg-slate-50/50 transition-colors ${item.stockStatus === 'OUT_OF_STOCK' ? 'bg-red-50/30' : item.stockStatus === 'LOW_STOCK' ? 'bg-amber-50/30' : ''}`}>
                  <td className="px-6 py-4 text-slate-500">{idx + 1}</td>
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-900">{item.medicineName}</div>
                    <div className="text-xs text-slate-500">{item.genericName}</div>
                  </td>
                  <td className="px-6 py-4 text-slate-700">{item.categoryName || '—'}</td>
                  <td className="px-6 py-4">
                    <span className={`font-semibold ${item.availableStock < item.minStock ? 'text-amber-600' : 'text-slate-700'}`}>
                      {item.availableStock}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-700">{item.reservedStock}</td>
                  <td className="px-6 py-4 text-slate-700">{item.minStock}</td>
                  <td className="px-6 py-4 text-slate-700">{item.expiryDate || '—'}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                      item.stockStatus === 'IN_STOCK' ? 'bg-emerald-100 text-emerald-700' :
                      item.stockStatus === 'LOW_STOCK' ? 'bg-amber-100 text-amber-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {item.stockStatus?.replace(/_/g, ' ')}
                    </span>
                  </td>
                  {isAdmin && (
                    <td className="px-6 py-4 text-right">
                      <button className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg text-sm font-semibold transition-colors" onClick={() => openModal(item)}>
                        📦 Adjust
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Adjust Stock Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4" onClick={() => setModal(null)}>
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">Adjust Stock</h3>
              <button className="text-slate-400 hover:text-slate-600 transition-colors" onClick={() => setModal(null)}>✕</button>
            </div>
            <div className="p-6">
              <p className="text-lg font-bold text-slate-900 mb-1">📦 {modal.medicine.medicineName}</p>
              <p className="text-sm text-slate-500 mb-6">Current Available: <strong className="text-slate-700">{modal.medicine.availableStock}</strong></p>

              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Action</label>
              <select
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all text-slate-700 cursor-pointer"
                value={form.action}
                onChange={e => setForm(f => ({ ...f, action: e.target.value }))}
              >
                {Object.entries(ACTION_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>

              {['INCREASE','DECREASE','ADJUST','RESTOCK'].includes(form.action) && (
                <>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 mt-4">Quantity</label>
                  <input
                    type="number"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all text-slate-700"
                    min="1"
                    value={form.quantity}
                    onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))}
                    placeholder="Enter quantity"
                  />
                </>
              )}
            </div>
            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
              <button className="px-5 py-2.5 text-slate-600 font-semibold hover:bg-slate-200 rounded-xl transition-colors" onClick={() => setModal(null)}>Cancel</button>
              <button className="px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-xl shadow-sm transition-colors disabled:opacity-50" onClick={handleAdjust} disabled={saving}>
                {saving ? 'Saving…' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminInventoryPage;
