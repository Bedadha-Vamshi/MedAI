import React, { useEffect, useState } from 'react';
import { ShieldCheck, Search, Filter, Eye, Check, X } from 'lucide-react';
import { getAllPrescriptions, approvePrescription, rejectPrescription } from '../services/prescriptionService';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import FileViewer from '../components/FileViewer';
import RemarksPanel from '../components/RemarksPanel';

const AdminPrescriptionManagement = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL'); // ALL, PENDING, APPROVED, REJECTED
  
  // Modal state
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const fetchPrescriptions = async () => {
    setLoading(true);
    try {
      const res = await getAllPrescriptions();
      setPrescriptions(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (action) => {
    if (!selectedPrescription) return;
    setActionLoading(true);
    try {
      const apiCall = action === 'APPROVE' ? approvePrescription : rejectPrescription;
      const res = await apiCall(selectedPrescription.id, remarks);
      
      // Update local state
      setPrescriptions(prev => prev.map(p => p.id === res.data.id ? res.data : p));
      setSelectedPrescription(null);
      setRemarks('');
    } catch (e) {
      alert(e.response?.data?.message || `Failed to ${action.toLowerCase()} prescription.`);
    } finally {
      setActionLoading(false);
    }
  };

  const filteredPrescriptions = prescriptions.filter(p => filter === 'ALL' || p.status === filter);

  if (loading) return <div className="py-20"><LoadingSpinner text="Loading secure dashboard..." /></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-red-100 flex items-center justify-center text-red-600">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Rx Verification Center</h1>
            <p className="text-slate-500">Review and manage patient prescriptions.</p>
          </div>
        </div>

        <div className="flex bg-white p-1 rounded-xl shadow-sm border border-slate-200">
          {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
                filter === f ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {f.charAt(0) + f.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="glass-panel rounded-3xl overflow-hidden shadow-lg border border-slate-200">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-semibold">User</th>
                <th className="px-6 py-4 font-semibold">Document</th>
                <th className="px-6 py-4 font-semibold">Order Ref</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredPrescriptions.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-bold text-slate-900">{p.userFullName}</div>
                    <div className="text-xs text-slate-500">{new Date(p.uploadedAt).toLocaleString()}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="truncate max-w-[200px] text-sm text-slate-700">{p.fileName}</span>
                      <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-500 rounded font-bold uppercase">{p.fileType.split('/')[1] || 'FILE'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {p.orderNumber ? (
                      <span className="font-medium text-brand-600 text-sm">#{p.orderNumber}</span>
                    ) : (
                      <span className="text-slate-400 text-sm italic">Unlinked</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <button 
                      onClick={() => setSelectedPrescription(p)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-lg transition-colors"
                    >
                      <Eye className="w-4 h-4" /> Review
                    </button>
                  </td>
                </tr>
              ))}
              {filteredPrescriptions.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-slate-500">
                    No prescriptions found matching your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review Modal */}
      {selectedPrescription && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setSelectedPrescription(null)}></div>
          <div className="relative w-full max-w-5xl bg-white rounded-3xl shadow-2xl flex flex-col max-h-full overflow-hidden animate-fade-in-up">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-3">
                  Reviewing Document <StatusBadge status={selectedPrescription.status} />
                </h2>
                <p className="text-sm text-slate-500 mt-1">Uploaded by {selectedPrescription.userFullName}</p>
              </div>
              <button 
                onClick={() => setSelectedPrescription(null)}
                className="w-10 h-10 rounded-full bg-slate-50 text-slate-500 hover:bg-red-50 hover:text-red-500 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body (Scrollable) */}
            <div className="p-6 overflow-y-auto flex-1 bg-slate-50">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                <div className="lg:col-span-2">
                  <FileViewer 
                    fileUrl={selectedPrescription.fileUrl} 
                    fileType={selectedPrescription.fileType} 
                    fileName={selectedPrescription.fileName} 
                  />
                  {selectedPrescription.status !== 'PENDING' && (
                    <RemarksPanel remarks={selectedPrescription.remarks} status={selectedPrescription.status} />
                  )}
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col h-full">
                  <h3 className="font-bold text-slate-900 mb-4 border-b border-slate-100 pb-2">Verification Controls</h3>
                  
                  {selectedPrescription.status === 'PENDING' ? (
                    <div className="flex-1 flex flex-col">
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Pharmacist Remarks (Optional)</label>
                      <textarea 
                        className="medical-input flex-1 mb-6 resize-none"
                        placeholder="Add notes for the patient..."
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                      />
                      <div className="flex gap-3 mt-auto">
                        <button 
                          onClick={() => handleAction('REJECT')}
                          disabled={actionLoading}
                          className="flex-1 py-3 bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                          <XCircle className="w-5 h-5" /> Reject
                        </button>
                        <button 
                          onClick={() => handleAction('APPROVE')}
                          disabled={actionLoading}
                          className="flex-1 py-3 bg-heal-50 hover:bg-heal-100 text-heal-700 font-bold rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                          <Check className="w-5 h-5" /> Approve
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-10">
                      <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-4">
                        <ShieldCheck className="w-8 h-8 text-slate-300" />
                      </div>
                      <p className="text-slate-500 font-medium">This document has already been verified.</p>
                      <p className="text-xs text-slate-400 mt-2">Verified by: {selectedPrescription.verifiedByName}</p>
                    </div>
                  )}
                </div>

              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default AdminPrescriptionManagement;
