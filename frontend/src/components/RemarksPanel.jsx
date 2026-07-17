import React from 'react';
import { AlertCircle } from 'lucide-react';

const RemarksPanel = ({ remarks, status }) => {
  if (!remarks) return null;

  const isRejected = status === 'REJECTED';
  const bgColor = isRejected ? 'bg-red-50 border-red-200' : 'bg-slate-50 border-slate-200';
  const textColor = isRejected ? 'text-red-800' : 'text-slate-700';
  const iconColor = isRejected ? 'text-red-500' : 'text-slate-400';

  return (
    <div className={`p-5 rounded-2xl border ${bgColor} flex items-start gap-3 mt-4`}>
      <AlertCircle className={`w-5 h-5 ${iconColor} mt-0.5 flex-shrink-0`} />
      <div>
        <h4 className="text-sm font-bold text-slate-900 mb-1">Pharmacist Remarks</h4>
        <p className={`text-sm ${textColor} leading-relaxed`}>{remarks}</p>
      </div>
    </div>
  );
};

export default RemarksPanel;
