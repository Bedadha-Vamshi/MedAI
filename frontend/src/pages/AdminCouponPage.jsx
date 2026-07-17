import React, { useEffect, useState } from 'react';
import { getCoupons, createCoupon, updateCoupon, deleteCoupon } from '../services/couponService';

const AdminCouponPage = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    couponCode: '',
    description: '',
    discountType: 'PERCENTAGE',
    discountValue: '',
    minimumOrderAmount: '',
    maximumDiscount: '',
    startDate: '',
    expiryDate: '',
    usageLimit: '',
    status: 'ACTIVE',
  });
  const [error, setError] = useState('');

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const res = await getCoupons();
      setCoupons(res.data);
    } catch (err) {}
    setLoading(false);
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleOpenCreate = () => {
    setEditingCoupon(null);
    setFormData({
      couponCode: '',
      description: '',
      discountType: 'PERCENTAGE',
      discountValue: '',
      minimumOrderAmount: '',
      maximumDiscount: '',
      startDate: '',
      expiryDate: '',
      usageLimit: '',
      status: 'ACTIVE',
    });
    setError('');
    setShowModal(true);
  };

  const handleOpenEdit = (coupon) => {
    setEditingCoupon(coupon);
    setFormData({
      couponCode: coupon.couponCode,
      description: coupon.description || '',
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      minimumOrderAmount: coupon.minimumOrderAmount || '',
      maximumDiscount: coupon.maximumDiscount || '',
      startDate: coupon.startDate ? coupon.startDate.substring(0, 16) : '',
      expiryDate: coupon.expiryDate ? coupon.expiryDate.substring(0, 16) : '',
      usageLimit: coupon.usageLimit || '',
      status: coupon.status,
    });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const dataToSend = {
      ...formData,
      discountValue: parseFloat(formData.discountValue),
      minimumOrderAmount: formData.minimumOrderAmount ? parseFloat(formData.minimumOrderAmount) : 0,
      maximumDiscount: formData.maximumDiscount ? parseFloat(formData.maximumDiscount) : null,
      usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : null,
      startDate: formData.startDate ? new Date(formData.startDate).toISOString() : null,
      expiryDate: formData.expiryDate ? new Date(formData.expiryDate).toISOString() : null,
    };

    try {
      if (editingCoupon) {
        await updateCoupon(editingCoupon.id, dataToSend);
      } else {
        await createCoupon(dataToSend);
      }
      setShowModal(false);
      fetchCoupons();
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving coupon.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon?')) return;
    try {
      await deleteCoupon(id);
      fetchCoupons();
    } catch (err) {}
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-64 space-y-4">
      <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-slate-800"></div>
      <p className="text-slate-500 font-medium">Loading Coupons...</p>
    </div>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Coupons Management</h1>
          <p className="text-sm text-slate-500 mt-1">Configure promotion rules and discounts</p>
        </div>
        <button className="px-5 py-2.5 bg-slate-800 text-white rounded-lg text-sm font-semibold hover:bg-slate-700 transition-colors shadow-sm" onClick={handleOpenCreate}>
          + Create Coupon
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600 whitespace-nowrap">
          <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
            <tr>
              <th className="px-4 py-3 font-semibold">Code</th>
              <th className="px-4 py-3 font-semibold">Description</th>
              <th className="px-4 py-3 font-semibold">Type</th>
              <th className="px-4 py-3 font-semibold">Value</th>
              <th className="px-4 py-3 font-semibold">Min Spend</th>
              <th className="px-4 py-3 font-semibold">Max Discount</th>
              <th className="px-4 py-3 font-semibold">Expiry</th>
              <th className="px-4 py-3 font-semibold">Usage Limit</th>
              <th className="px-4 py-3 font-semibold text-center">Used</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {coupons.length === 0 ? (
              <tr><td colSpan={11} className="text-center py-8 text-slate-500">No coupons created yet.</td></tr>
            ) : (
              coupons.map((coupon) => (
                <tr key={coupon.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-4 py-3 font-bold text-blue-600 bg-blue-50/30">{coupon.couponCode}</td>
                  <td className="px-4 py-3 text-slate-500 truncate max-w-[200px]" title={coupon.description}>{coupon.description || '-'}</td>
                  <td className="px-4 py-3 font-medium text-slate-700">{coupon.discountType}</td>
                  <td className="px-4 py-3 font-bold text-slate-800">{coupon.discountType === 'PERCENTAGE' ? `${coupon.discountValue}%` : `₹${coupon.discountValue}`}</td>
                  <td className="px-4 py-3">{coupon.minimumOrderAmount > 0 ? `₹${coupon.minimumOrderAmount}` : '-'}</td>
                  <td className="px-4 py-3">{coupon.maximumDiscount ? `₹${coupon.maximumDiscount}` : '-'}</td>
                  <td className="px-4 py-3">{coupon.expiryDate ? new Date(coupon.expiryDate).toLocaleDateString() : <span className="text-slate-400">Never</span>}</td>
                  <td className="px-4 py-3">{coupon.usageLimit || '∞'}</td>
                  <td className="px-4 py-3 text-center font-medium">{coupon.usedCount}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold tracking-wide ${coupon.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                      {coupon.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" onClick={() => handleOpenEdit(coupon)} title="Edit">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                        </svg>
                      </button>
                      <button className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" onClick={() => handleDelete(coupon.id)} title="Delete">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-800">{editingCoupon ? 'Edit Coupon' : 'Create New Coupon'}</h3>
              <button className="text-slate-400 hover:text-slate-600 transition-colors p-1" onClick={() => setShowModal(false)}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="overflow-y-auto p-6">
              {error && <div className="mb-6 p-4 bg-red-50 text-red-600 border border-red-100 rounded-lg text-sm">{error}</div>}
              
              <form id="coupon-form" onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="coupon-code" className="text-sm font-medium text-slate-700">Coupon Code <span className="text-red-500">*</span></label>
                    <input
                      id="coupon-code"
                      type="text"
                      className="px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-800 bg-slate-50 text-slate-800 uppercase font-semibold"
                      value={formData.couponCode}
                      onChange={(e) => setFormData({ ...formData, couponCode: e.target.value.toUpperCase() })}
                      placeholder="e.g. SAVE20"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="coupon-status" className="text-sm font-medium text-slate-700">Status</label>
                    <select
                      id="coupon-status"
                      className="px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-800 bg-slate-50 text-slate-800"
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="INACTIVE">INACTIVE</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="coupon-desc" className="text-sm font-medium text-slate-700">Description</label>
                  <input
                    id="coupon-desc"
                    type="text"
                    className="px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-800 bg-slate-50 text-slate-800 w-full"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe details of the coupon..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="discount-type" className="text-sm font-medium text-slate-700">Discount Type</label>
                    <select
                      id="discount-type"
                      className="px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-800 bg-white text-slate-800"
                      value={formData.discountType}
                      onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
                    >
                      <option value="PERCENTAGE">PERCENTAGE (%)</option>
                      <option value="FLAT">FLAT AMOUNT (₹)</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="discount-val" className="text-sm font-medium text-slate-700">Discount Value <span className="text-red-500">*</span></label>
                    <input
                      id="discount-val"
                      type="number"
                      step="0.01"
                      className="px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-800 bg-white text-slate-800"
                      value={formData.discountValue}
                      onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                      placeholder="e.g. 10 or 100"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="min-spend" className="text-sm font-medium text-slate-700">Minimum Spend (₹)</label>
                    <input
                      id="min-spend"
                      type="number"
                      step="0.01"
                      className="px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-800 bg-slate-50 text-slate-800"
                      value={formData.minimumOrderAmount}
                      onChange={(e) => setFormData({ ...formData, minimumOrderAmount: e.target.value })}
                      placeholder="0.00"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="max-discount" className="text-sm font-medium text-slate-700">Max Discount Capped (₹)</label>
                    <input
                      id="max-discount"
                      type="number"
                      step="0.01"
                      className="px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-800 bg-slate-50 text-slate-800"
                      value={formData.maximumDiscount}
                      onChange={(e) => setFormData({ ...formData, maximumDiscount: e.target.value })}
                      placeholder="Unlimited if empty"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="start-date" className="text-sm font-medium text-slate-700">Start Date</label>
                    <input
                      id="start-date"
                      type="datetime-local"
                      className="px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-800 bg-slate-50 text-slate-800"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="expiry-date" className="text-sm font-medium text-slate-700">Expiry Date</label>
                    <input
                      id="expiry-date"
                      type="datetime-local"
                      className="px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-800 bg-slate-50 text-slate-800"
                      value={formData.expiryDate}
                      onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="usage-limit" className="text-sm font-medium text-slate-700">Usage Limit (Total across all users)</label>
                  <input
                    id="usage-limit"
                    type="number"
                    className="px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-800 bg-slate-50 text-slate-800 w-full"
                    value={formData.usageLimit}
                    onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                    placeholder="Unlimited if empty"
                  />
                </div>
              </form>
            </div>
            
            <div className="flex justify-end gap-3 p-6 border-t border-slate-100 bg-slate-50">
              <button type="button" className="px-5 py-2 border border-slate-200 bg-white text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors shadow-sm" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button type="submit" form="coupon-form" className="px-5 py-2 bg-slate-800 text-white rounded-lg text-sm font-medium hover:bg-slate-700 transition-colors shadow-sm">
                {editingCoupon ? 'Update Coupon' : 'Save Coupon'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCouponPage;
