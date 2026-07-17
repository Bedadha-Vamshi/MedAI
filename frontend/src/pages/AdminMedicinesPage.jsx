import React, { useEffect, useState, useCallback } from 'react';
import { Plus, X, Search } from 'lucide-react';
import { getAllMedicines, createMedicine, updateMedicine, deleteMedicine } from '../services/medicineService';
import MedicineTable from '../components/MedicineTable';
import MedicineForm from '../components/MedicineForm';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminMedicinesPage = () => {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchMedicines = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAllMedicines({ page, size: 10, sortBy: 'createdAt', sortDir: 'desc' });
      setMedicines(res.data.content);
      setTotalPages(res.data.totalPages);
    } catch (e) {
      setError('Failed to load medicines.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchMedicines(); }, [fetchMedicines]);

  const notify = (msg, isError = false) => {
    if (isError) setError(msg); else setSuccess(msg);
    setTimeout(() => { setError(null); setSuccess(null); }, 4000);
  };

  const handleCreate = async (data) => {
    setFormLoading(true);
    try {
      await createMedicine(data);
      notify('Medicine created successfully!');
      setShowForm(false);
      fetchMedicines();
    } catch (e) {
      notify(e.response?.data?.message || 'Failed to create medicine.', true);
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdate = async (data) => {
    setFormLoading(true);
    try {
      await updateMedicine(editingMedicine.id, data);
      notify('Medicine updated successfully!');
      setShowForm(false);
      setEditingMedicine(null);
      fetchMedicines();
    } catch (e) {
      notify(e.response?.data?.message || 'Failed to update medicine.', true);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteMedicine(id);
      notify('Medicine deactivated successfully.');
      setConfirmDeleteId(null);
      fetchMedicines();
    } catch (e) {
      notify('Failed to delete medicine.', true);
    }
  };

  const openEdit = (medicine) => {
    setEditingMedicine(medicine);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingMedicine(null);
  };

  const filteredMedicines = medicines.filter(m =>
    m.medicineName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (m.genericName || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Medicine Management</h1>
          <p className="text-slate-500 mt-1">Admin panel — add, edit, or remove medicines from the catalog.</p>
        </div>
        <button
          onClick={() => { setEditingMedicine(null); setShowForm(true); }}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-2xl shadow-md transition-all duration-200"
        >
          <Plus className="w-4 h-4" /> Add Medicine
        </button>
      </div>

      {/* Notifications */}
      {success && (
        <div className="mb-6 p-4 bg-heal-50 border border-heal-200 text-heal-800 rounded-2xl text-sm font-medium">
          ✓ {success}
        </div>
      )}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-sm font-medium">
          ✗ {error}
        </div>
      )}

      {/* Search bar */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Quick filter by medicine or generic name..."
          className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all max-w-lg"
        />
      </div>

      {/* Table */}
      {loading ? (
        <LoadingSpinner />
      ) : filteredMedicines.length === 0 ? (
        <EmptyState title="No medicines found" description="Add your first medicine using the button above." />
      ) : (
        <>
          <MedicineTable
            medicines={filteredMedicines}
            onEdit={openEdit}
            onDelete={(id) => setConfirmDeleteId(id)}
            loading={false}
          />
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}

      {/* ── Form Modal ── */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-8 pb-8 overflow-y-auto bg-slate-900/60 backdrop-blur-sm px-4">
          <div className="relative w-full max-w-3xl bg-white border border-slate-100 rounded-3xl p-8 shadow-2xl">
            <button onClick={closeForm} className="absolute top-5 right-5 w-9 h-9 rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-500 flex items-center justify-center transition-all">
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-8">
              {editingMedicine ? 'Edit Medicine' : 'Add New Medicine'}
            </h2>
            <MedicineForm
              initialData={editingMedicine}
              onSubmit={editingMedicine ? handleUpdate : handleCreate}
              loading={formLoading}
            />
          </div>
        </div>
      )}

      {/* ── Delete Confirm Modal ── */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm px-4">
          <div className="bg-white border border-slate-100 rounded-3xl p-8 max-w-sm w-full shadow-2xl text-center">
            <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-5">
              <X className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 mb-2">Deactivate Medicine</h3>
            <p className="text-slate-500 text-sm mb-8">This medicine will be marked as inactive and hidden from the catalog. This action can be reversed.</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDeleteId(null)} className="flex-1 py-3 border border-slate-200 rounded-2xl text-slate-700 font-semibold hover:bg-slate-50 transition-all">
                Cancel
              </button>
              <button onClick={() => handleDelete(confirmDeleteId)} className="flex-1 py-3 bg-red-500 hover:bg-red-600 text-white rounded-2xl font-semibold transition-all">
                Deactivate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminMedicinesPage;
