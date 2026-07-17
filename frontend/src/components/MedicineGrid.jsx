import React from 'react';
import MedicineCard from './MedicineCard';
import LoadingSpinner from './LoadingSpinner';

// Skeleton card for loading state
const SkeletonCard = () => (
  <div className="glass-panel rounded-3xl overflow-hidden animate-pulse">
    <div className="h-48 bg-slate-200"></div>
    <div className="p-5 space-y-3">
      <div className="h-3 w-20 bg-slate-200 rounded-full"></div>
      <div className="h-4 w-3/4 bg-slate-200 rounded-full"></div>
      <div className="h-3 w-1/2 bg-slate-200 rounded-full"></div>
      <div className="h-8 bg-slate-100 rounded-xl mt-4"></div>
    </div>
  </div>
);

const MedicineGrid = ({ medicines, loading, skeletonCount = 8 }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: skeletonCount }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {medicines.map((medicine) => (
        <MedicineCard key={medicine.id} medicine={medicine} />
      ))}
    </div>
  );
};

export default MedicineGrid;
