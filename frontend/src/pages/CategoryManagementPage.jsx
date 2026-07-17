import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, X, Tag } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { getAllCategories, createCategory, updateCategory, deleteCategory } from '../services/medicineService';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const CategoryManagementPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await getAllCategories();
      setCategories(res.data);
    } catch { setError('Failed to load categories.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCategories(); }, []);

  const notify = (msg, isError = false) => {
    if (isError) setError(msg); else setSuccess(msg);
    setTimeout(() => { setError(null); setSuccess(null); }, 4000);
  };

  const openCreate = () => { reset({ name: '', description: '', status: 'ACTIVE' }); setEditingCategory(null); setShowForm(true); };
  const openEdit = (cat) => {
    setValue('name', cat.name); setValue('description', cat.description); setValue('status', cat.status);
    setEditingCategory(cat); setShowForm(true);
  };

  const onSubmit = async (data) => {
    setFormLoading(true);
    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, data);
        notify('Category updated successfully!');
      } else {
        await createCategory(data);
        notify('Category created successfully!');
      }
      setShowForm(false);
      fetchCategories();
    } catch (e) {
      notify(e.response?.data?.message || 'Failed to save category.', true);
    } finally { setFormLoading(false); }
  };

  const handleDelete = async (id) => {
    try {
      await deleteCategory(id);
      notify('Category deactivated.');
      setConfirmDeleteId(null);
      fetchCategories();
    } catch { notify('Failed to delete category.', true); }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Category Management</h1>
          <p className="text-slate-500 mt-1">Organize medicines into logical categories.</p>
        </div>
        <button onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-2xl shadow-md transition-all">
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      {success && <div className="mb-6 p-4 bg-heal-50 border border-heal-200 text-heal-800 rounded-2xl text-sm font-medium">✓ {success}</div>}
      {error && <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-sm font-medium">✗ {error}</div>}

      {loading ? <LoadingSpinner /> : categories.length === 0 ? (
        <EmptyState title="No categories yet" description="Add your first category to organize medicines." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map(cat => (
            <div key={cat.id} className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-lg transition-all duration-300">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center">
                  <Tag className="w-5 h-5 text-brand-500" />
                </div>
                <span className={`text-xs font-semibold px-2 py-1 rounded-lg ${
                  cat.status === 'ACTIVE' ? 'bg-heal-50 text-heal-600' : 'bg-slate-100 text-slate-500'
                }`}>{cat.status}</span>
              </div>
              <h3 className="font-bold text-slate-900 text-lg mb-1">{cat.name}</h3>
              <p className="text-sm text-slate-400 line-clamp-2 mb-4">{cat.description || 'No description provided.'}</p>
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <span className="text-xs text-slate-400">{cat.medicineCount} medicines</span>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(cat)} className="p-2 rounded-xl text-brand-500 hover:bg-brand-50 transition-all">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => setConfirmDeleteId(cat.id)} className="p-2 rounded-xl text-red-500 hover:bg-red-50 transition-all">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Form Modal ── */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm px-4">
          <div className="relative w-full max-w-md bg-white border border-slate-100 rounded-3xl p-8 shadow-2xl">
            <button onClick={() => setShowForm(false)} className="absolute top-5 right-5 w-9 h-9 rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-500 flex items-center justify-center transition-all">
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-6">{editingCategory ? 'Edit Category' : 'New Category'}</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Category Name *</label>
                <input className={`w-full px-4 py-3 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all ${errors.name ? 'border-red-300' : 'border-slate-200'}`} placeholder="e.g. Antibiotics"
                  {...register('name', { required: 'Category name is required' })} />
                {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Description</label>
                <textarea rows={3} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all" placeholder="Brief description of this category..."
                  {...register('description')} />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Status</label>
                <select className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all cursor-pointer" {...register('status')}>
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="px-5 py-2.5 border border-slate-200 rounded-2xl text-slate-700 font-semibold hover:bg-slate-50 transition-all">
                  Cancel
                </button>
                <button type="submit" disabled={formLoading}
                  className="px-6 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-2xl shadow-md transition-all flex items-center gap-2">
                  {formLoading && <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"></div>}
                  {editingCategory ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirm ── */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm px-4">
          <div className="bg-white border border-slate-100 rounded-3xl p-8 max-w-sm w-full shadow-2xl text-center">
            <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-5">
              <Trash2 className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 mb-2">Deactivate Category?</h3>
            <p className="text-slate-500 text-sm mb-8">The category will be marked inactive. Existing medicines under it will not be deleted.</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDeleteId(null)} className="flex-1 py-3 border border-slate-200 rounded-2xl text-slate-700 font-semibold hover:bg-slate-50 transition-all">Cancel</button>
              <button onClick={() => handleDelete(confirmDeleteId)} className="flex-1 py-3 bg-red-500 hover:bg-red-600 text-white rounded-2xl font-semibold transition-all">Deactivate</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryManagementPage;
