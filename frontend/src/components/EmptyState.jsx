import React from 'react';
import { PackageSearch } from 'lucide-react';

const EmptyState = ({ title = 'No results found', description = 'Try adjusting your search or filters.', icon }) => {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-20 h-20 rounded-3xl bg-brand-50 border border-brand-100 flex items-center justify-center mb-6 shadow-sm">
        {icon || <PackageSearch className="w-10 h-10 text-brand-400" />}
      </div>
      <h3 className="text-xl font-bold text-slate-700 mb-2">{title}</h3>
      <p className="text-sm text-slate-400 max-w-sm leading-relaxed">{description}</p>
    </div>
  );
};

export default EmptyState;
