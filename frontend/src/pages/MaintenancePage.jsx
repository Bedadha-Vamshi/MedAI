import React from 'react';
import { Settings, RefreshCw } from 'lucide-react';

const MaintenancePage = () => {
  const handleReload = () => {
    window.location.reload();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="glassmorphism-card text-center" style={{ maxWidth: '400px', padding: '3rem' }}>
        <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center mx-auto mb-6">
          <Settings className="w-8 h-8 text-blue-500 animate-spin" style={{ animationDuration: '4s' }} />
        </div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '0.75rem' }}>System Maintenance</h2>
        <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: '1.6', marginBottom: '2rem' }}>
          PharmaCare AI is currently undergoing scheduled system updates. We will be back online shortly.
        </p>
        <button className="w-full py-3 bg-brand-500 text-white font-bold rounded-2xl hover:bg-brand-600 transition-all flex items-center justify-center gap-2" onClick={handleReload}>
          <RefreshCw className="w-4 h-4" /> Reload System
        </button>
      </div>
    </div>
  );
};

export default MaintenancePage;
