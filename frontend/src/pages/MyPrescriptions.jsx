import React, { useEffect, useState } from 'react';
import { FileText, Eye, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getUserPrescriptions } from '../services/prescriptionService';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import EmptyCartState from '../components/EmptyCartState';

const MyPrescriptions = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUserPrescriptions()
      .then(res => setPrescriptions(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="py-20"><LoadingSpinner text="Loading your prescriptions..." /></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-2xl bg-brand-100 flex items-center justify-center text-brand-600">
          <FileText className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">My Prescriptions</h1>
          <p className="text-slate-500">Track and manage your uploaded medical documents.</p>
        </div>
      </div>

      {prescriptions.length === 0 ? (
        <EmptyCartState 
          title="No Prescriptions Found" 
          description="You haven't uploaded any prescriptions yet."
          actionText="Shop Medicines"
          actionLink="/medicines"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {prescriptions.map(p => (
            <div key={p.id} className="glass-panel p-6 rounded-3xl hover:shadow-lg transition-all duration-300 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center">
                  {p.fileType === 'application/pdf' ? (
                    <FileText className="w-6 h-6 text-red-400" />
                  ) : (
                    <img src={p.fileUrl} alt="Preview" className="w-full h-full object-cover rounded-xl opacity-75" />
                  )}
                </div>
                <StatusBadge status={p.status} />
              </div>
              
              <h3 className="font-bold text-slate-900 truncate" title={p.fileName}>{p.fileName}</h3>
              <p className="text-sm text-slate-500 mb-4">Uploaded on {new Date(p.uploadedAt).toLocaleDateString()}</p>
              
              {p.orderNumber && (
                <div className="mb-4 text-xs font-semibold px-3 py-2 bg-slate-50 rounded-lg text-slate-600 border border-slate-100 flex items-center gap-2">
                  Linked to Order: <span className="text-brand-600">{p.orderNumber}</span>
                </div>
              )}

              <div className="mt-auto pt-4 border-t border-slate-100">
                <Link 
                  to={`/prescriptions/${p.id}`}
                  className="w-full py-2.5 bg-brand-50 hover:bg-brand-100 text-brand-600 font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors"
                >
                  <Eye className="w-4 h-4" /> View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyPrescriptions;
