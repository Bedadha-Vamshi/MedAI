import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { AlertCircle, Loader } from 'lucide-react';
import ImageUpload from './ImageUpload';
import { getActiveCategories } from '../services/medicineService';

const MedicineForm = ({ initialData, onSubmit, loading }) => {
  const [categories, setCategories] = useState([]);
  const [imageUrl, setImageUrl] = useState(initialData?.imageUrl || '');

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      medicineName: initialData?.medicineName || '',
      genericName: initialData?.genericName || '',
      description: initialData?.description || '',
      manufacturer: initialData?.manufacturer || '',
      categoryId: initialData?.categoryId || '',
      price: initialData?.price || '',
      discount: initialData?.discount || 0,
      stock: initialData?.stock || 0,
      dosage: initialData?.dosage || '',
      expiryDate: initialData?.expiryDate || '',
      prescriptionRequired: initialData?.prescriptionRequired || false,
      status: initialData?.status || 'ACTIVE',
    },
  });

  useEffect(() => {
    getActiveCategories().then(res => setCategories(res.data)).catch(() => {});
    if (initialData) reset({ ...initialData, categoryId: initialData.categoryId });
  }, [initialData]);

  const handleFormSubmit = (data) => {
    onSubmit({ ...data, imageUrl });
  };

  const inputCls = (err) =>
    `medical-input ${err ? 'border-red-300 focus:border-red-500 focus:ring-red-500/10' : ''}`;

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Image Upload */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Medicine Image</label>
        <ImageUpload currentImageUrl={imageUrl} onImageUploaded={(url) => setImageUrl(url)} />
      </div>

      {/* Name fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Medicine Name *</label>
          <input className={inputCls(errors.medicineName)} placeholder="e.g. Amoxil 500mg" {...register('medicineName', { required: 'Medicine name is required' })} />
          {errors.medicineName && <p className="mt-1 text-xs text-red-600">{errors.medicineName.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Generic Name</label>
          <input className={inputCls()} placeholder="e.g. Amoxicillin" {...register('genericName')} />
        </div>
      </div>

      {/* Manufacturer & Category */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Manufacturer *</label>
          <input className={inputCls(errors.manufacturer)} placeholder="e.g. GlaxoSmithKline" {...register('manufacturer', { required: 'Manufacturer is required' })} />
          {errors.manufacturer && <p className="mt-1 text-xs text-red-600">{errors.manufacturer.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Category *</label>
          <select className={inputCls(errors.categoryId)} {...register('categoryId', { required: 'Category is required' })}>
            <option value="">Select a category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
          {errors.categoryId && <p className="mt-1 text-xs text-red-600">{errors.categoryId.message}</p>}
        </div>
      </div>

      {/* Price, Discount, Stock */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Price ($) *</label>
          <input type="number" step="0.01" min="0.01" className={inputCls(errors.price)} placeholder="0.00"
            {...register('price', { required: 'Price is required', min: { value: 0.01, message: 'Price must be > 0' } })} />
          {errors.price && <p className="mt-1 text-xs text-red-600">{errors.price.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Discount (%)</label>
          <input type="number" step="0.01" min="0" max="100" className={inputCls()} placeholder="0"
            {...register('discount', { min: { value: 0, message: 'Cannot be negative' }, max: { value: 100, message: 'Cannot exceed 100' } })} />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Stock *</label>
          <input type="number" min="0" className={inputCls(errors.stock)} placeholder="0"
            {...register('stock', { required: 'Stock is required', min: { value: 0, message: 'Cannot be negative' } })} />
          {errors.stock && <p className="mt-1 text-xs text-red-600">{errors.stock.message}</p>}
        </div>
      </div>

      {/* Dosage & Expiry */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Dosage</label>
          <input className={inputCls()} placeholder="e.g. 500mg — twice daily" {...register('dosage')} />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Expiry Date</label>
          <input type="date" className={inputCls()} {...register('expiryDate')} />
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Description *</label>
        <textarea rows={4} className={inputCls(errors.description)} placeholder="Detailed description of the medicine..."
          {...register('description', { required: 'Description is required' })} />
        {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>}
      </div>

      {/* Toggles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="flex items-center gap-3">
          <input id="prescriptionRequired" type="checkbox" className="h-4 w-4 rounded text-brand-500 border-slate-300 focus:ring-brand-500/20 cursor-pointer"
            {...register('prescriptionRequired')} />
          <label htmlFor="prescriptionRequired" className="text-sm font-medium text-slate-700 cursor-pointer">
            Prescription Required
          </label>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Status</label>
          <select className="medical-input" {...register('status')}>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
      </div>

      {/* Submit */}
      <div className="flex justify-end pt-2">
        <button type="submit" disabled={loading}
          className="inline-flex items-center gap-2 px-8 py-3 bg-brand-500 hover:bg-brand-600 disabled:bg-brand-300 text-white font-semibold rounded-2xl shadow-md transition-all duration-200">
          {loading && <Loader className="w-4 h-4 animate-spin" />}
          {initialData ? 'Update Medicine' : 'Create Medicine'}
        </button>
      </div>
    </form>
  );
};

export default MedicineForm;
