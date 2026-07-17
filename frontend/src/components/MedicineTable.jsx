import React from 'react';
import { Link } from 'react-router-dom';
import { Edit2, Trash2, AlertCircle, Package } from 'lucide-react';

const MedicineTable = ({ medicines, onEdit, onDelete, loading }) => {
  if (loading) {
    return (
      <div className="animate-pulse space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-16 bg-slate-100 rounded-2xl"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200">
      <table className="min-w-full divide-y divide-slate-100">
        <thead className="bg-slate-50">
          <tr>
            {['Medicine', 'Category', 'Price', 'Stock', 'Rx', 'Status', 'Actions'].map((h) => (
              <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-slate-50">
          {medicines.map((m) => (
            <tr key={m.id} className="hover:bg-slate-50 transition-colors duration-150">
              <td className="px-4 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {m.imageUrl ? (
                      <img src={m.imageUrl} alt={m.medicineName} className="w-full h-full object-cover" />
                    ) : (
                      <Package className="w-5 h-5 text-brand-300" />
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800 text-sm">{m.medicineName}</p>
                    {m.genericName && <p className="text-xs text-slate-400 italic">{m.genericName}</p>}
                  </div>
                </div>
              </td>
              <td className="px-4 py-4">
                <span className="text-xs bg-brand-50 text-brand-600 px-2 py-1 rounded-lg font-medium">
                  {m.categoryName}
                </span>
              </td>
              <td className="px-4 py-4">
                <div>
                  <p className="font-bold text-slate-800 text-sm">₹{(parseFloat(m.discountedPrice) * 83).toFixed(2)}</p>
                  {parseFloat(m.discount) > 0 && (
                    <p className="text-xs text-slate-400 line-through">₹{(parseFloat(m.price) * 83).toFixed(2)}</p>
                  )}
                </div>
              </td>
              <td className="px-4 py-4">
                <span className={`text-xs font-semibold px-2 py-1 rounded-lg ${
                  m.stock === 0 ? 'bg-red-50 text-red-600' :
                  m.stock < 20 ? 'bg-amber-50 text-amber-600' :
                  'bg-heal-50 text-heal-600'
                }`}>
                  {m.stock} units
                </span>
              </td>
              <td className="px-4 py-4">
                {m.prescriptionRequired ? (
                  <span className="inline-flex items-center gap-1 text-xs bg-amber-50 text-amber-600 px-2 py-1 rounded-lg font-medium">
                    <AlertCircle className="w-3 h-3" /> Yes
                  </span>
                ) : (
                  <span className="text-xs text-slate-400">No</span>
                )}
              </td>
              <td className="px-4 py-4">
                <span className={`text-xs font-semibold px-2 py-1 rounded-lg ${
                  m.status === 'ACTIVE' ? 'bg-heal-50 text-heal-600' : 'bg-slate-100 text-slate-500'
                }`}>
                  {m.status}
                </span>
              </td>
              <td className="px-4 py-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onEdit(m)}
                    className="p-2 rounded-xl text-brand-500 hover:bg-brand-50 transition-all duration-200"
                    title="Edit medicine"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDelete(m.id)}
                    className="p-2 rounded-xl text-red-500 hover:bg-red-50 transition-all duration-200"
                    title="Delete medicine"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default MedicineTable;
