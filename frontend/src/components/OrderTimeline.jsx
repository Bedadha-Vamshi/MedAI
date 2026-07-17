import React from 'react';
import { Check, Clock, PackageCheck, Truck, MapPin, X } from 'lucide-react';

const OrderTimeline = ({ status }) => {
  const steps = [
    { key: 'PENDING', label: 'Order Placed', icon: Clock },
    { key: 'CONFIRMED', label: 'Confirmed', icon: Check },
    { key: 'PACKED', label: 'Packed', icon: PackageCheck },
    { key: 'SHIPPED', label: 'Shipped', icon: Truck },
    { key: 'DELIVERED', label: 'Delivered', icon: MapPin },
  ];

  if (status === 'CANCELLED') {
    return (
      <div className="p-6 bg-red-50 border border-red-100 rounded-3xl flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-red-100 text-red-500 flex items-center justify-center">
          <X className="w-6 h-6" />
        </div>
        <div>
          <h3 className="font-bold text-red-800">Order Cancelled</h3>
          <p className="text-sm text-red-600 mt-1">This order was cancelled and will not be processed.</p>
        </div>
      </div>
    );
  }

  const currentIndex = steps.findIndex(s => s.key === status);
  const activeIndex = currentIndex === -1 ? 0 : currentIndex; // Fallback for unknown status

  return (
    <div className="relative py-8">
      {/* Background track line */}
      <div className="absolute top-14 left-[10%] right-[10%] h-1 bg-slate-100 rounded-full"></div>
      
      {/* Active track line */}
      <div 
        className="absolute top-14 left-[10%] h-1 bg-brand-500 rounded-full transition-all duration-500 ease-in-out" 
        style={{ width: `${(activeIndex / (steps.length - 1)) * 80}%` }}
      ></div>

      <div className="relative flex justify-between">
        {steps.map((step, idx) => {
          const isActive = idx <= activeIndex;
          const isCurrent = idx === activeIndex;
          const Icon = step.icon;

          return (
            <div key={step.key} className="flex flex-col items-center w-24">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 border-4 transition-colors duration-300 ${
                isActive 
                  ? 'bg-brand-500 border-white text-white shadow-md' 
                  : 'bg-white border-slate-100 text-slate-300'
              } ${isCurrent ? 'ring-4 ring-brand-100' : ''}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className={`text-xs font-bold text-center ${
                isActive ? 'text-slate-900' : 'text-slate-400'
              }`}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OrderTimeline;
