import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, CheckCircle2, XCircle, User, FileText } from 'lucide-react';
import { getPrescriptionById } from '../services/prescriptionService';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import FileViewer from '../components/FileViewer';
import RemarksPanel from '../components/RemarksPanel';

const PrescriptionDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [prescription, setPrescription] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPrescriptionById(id)
      .then(res => setPrescription(res.data))
      .catch(() => navigate('/prescriptions'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) return <div className="py-20"><LoadingSpinner text="Loading details..." /></div>;
  if (!prescription) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <Link to="/prescriptions" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-brand-600 mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Prescriptions
      </Link>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2 break-all">{prescription.fileName}</h1>
          <p className="text-slate-500 flex items-center gap-2">
            Uploaded on {new Date(prescription.uploadedAt).toLocaleString()}
          </p>
        </div>
        <StatusBadge status={prescription.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Document Viewer */}
        <div className="lg:col-span-2">
          <FileViewer 
            fileUrl={prescription.fileUrl} 
            fileType={prescription.fileType} 
            fileName={prescription.fileName} 
          />
          <RemarksPanel remarks={prescription.remarks} status={prescription.status} />
        </div>

        {/* Side Details Panel */}
        <div className="space-y-6">
          <div className="glass-panel rounded-3xl p-6">
            <h3 className="font-bold text-slate-900 mb-4 border-b border-slate-100 pb-2 flex items-center gap-2">
              <FileText className="w-5 h-5 text-brand-500" /> Document Info
            </h3>
            
            <div className="space-y-4 text-sm">
              <div>
                <p className="text-slate-500 text-xs font-semibold uppercase mb-1">Status</p>
                <StatusBadge status={prescription.status} />
              </div>

              {prescription.orderNumber && (
                <div>
                  <p className="text-slate-500 text-xs font-semibold uppercase mb-1">Linked Order</p>
                  <Link to={`/orders/${prescription.orderId}`} className="font-bold text-brand-600 hover:underline">
                    #{prescription.orderNumber}
                  </Link>
                </div>
              )}

              <div>
                <p className="text-slate-500 text-xs font-semibold uppercase mb-1">File Type</p>
                <p className="font-medium text-slate-900">{prescription.fileType}</p>
              </div>

              {prescription.verifiedAt && (
                <div>
                  <p className="text-slate-500 text-xs font-semibold uppercase mb-1">Verified On</p>
                  <p className="font-medium text-slate-900">{new Date(prescription.verifiedAt).toLocaleString()}</p>
                </div>
              )}

              {prescription.verifiedByName && (
                <div>
                  <p className="text-slate-500 text-xs font-semibold uppercase mb-1">Verified By</p>
                  <p className="font-medium text-slate-900 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" /> {prescription.verifiedByName}
                  </p>
                </div>
              )}
            </div>
            
            <div className="mt-6 pt-4 border-t border-slate-100">
              <a 
                href={prescription.fileUrl}
                download
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl flex items-center justify-center transition-colors"
              >
                Download Original
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrescriptionDetails;
