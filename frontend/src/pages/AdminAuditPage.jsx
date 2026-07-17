import React, { useEffect, useState, useCallback } from 'react';
import { getAuditLogs } from '../services/adminService';

const MODULE_OPTIONS = ['ALL','AUTH','INVENTORY','PRESCRIPTION','ORDER','MEDICINE','CATEGORY','USER','SYSTEM'];

const AdminAuditPage = () => {
  const [logs, setLogs] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [module, setModule] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, size: 20 };
      if (search) params.search = search;
      if (module !== 'ALL') params.module = module;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      const res = await getAuditLogs(params);
      setLogs(res.data.content || []);
      setTotalPages(res.data.totalPages || 0);
      setTotalElements(res.data.totalElements || 0);
    } catch {
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [search, module, startDate, endDate, page]);

  useEffect(() => { load(); }, [load]);

  const handleSearch = (e) => { e.preventDefault(); setPage(0); load(); };

  const moduleColor = {
    AUTH: '#8b5cf6', INVENTORY: '#f59e0b', ORDER: '#3b82f6',
    MEDICINE: '#22c55e', PRESCRIPTION: '#06b6d4', CATEGORY: '#ec4899',
    USER: '#f97316', SYSTEM: '#64748b',
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col gap-1 mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Audit Logs</h1>
        <p className="text-sm text-slate-500">Complete activity trail — {totalElements.toLocaleString()} records</p>
      </div>

      {/* Filters */}
      <form className="flex flex-wrap gap-4 items-center bg-white p-4 rounded-xl shadow-sm border border-slate-100" onSubmit={handleSearch}>
        <input
          className="flex-1 min-w-[200px] px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-800 bg-slate-50 text-slate-700"
          placeholder="🔍 Search by user, action, description…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select 
          className="px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-800 bg-slate-50 text-slate-700" 
          value={module} 
          onChange={e => { setModule(e.target.value); setPage(0); }}
        >
          {MODULE_OPTIONS.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
        <input 
          type="date" 
          className="px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-800 bg-slate-50 text-slate-700" 
          value={startDate} 
          onChange={e => setStartDate(e.target.value)} 
        />
        <input 
          type="date" 
          className="px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-800 bg-slate-50 text-slate-700" 
          value={endDate} 
          onChange={e => setEndDate(e.target.value)} 
        />
        <button type="submit" className="px-5 py-2 bg-slate-800 text-white rounded-lg text-sm font-medium hover:bg-slate-700 transition-colors">Apply</button>
        <button type="button" className="px-5 py-2 bg-transparent text-slate-600 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors" onClick={() => { setSearch(''); setModule('ALL'); setStartDate(''); setEndDate(''); setPage(0); }}>Reset</button>
      </form>

      {/* Table */}
      {loading ? (
        <div className="flex flex-col items-center justify-center h-64 space-y-4">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-slate-800"></div>
          <p className="text-slate-500 font-medium">Loading audit logs…</p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600 whitespace-nowrap">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="px-4 py-3 font-semibold">#</th>
                  <th className="px-4 py-3 font-semibold">Timestamp</th>
                  <th className="px-4 py-3 font-semibold">User</th>
                  <th className="px-4 py-3 font-semibold">Module</th>
                  <th className="px-4 py-3 font-semibold">Action</th>
                  <th className="px-4 py-3 font-semibold">Description</th>
                  <th className="px-4 py-3 font-semibold">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {logs.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-8 text-slate-500">No audit logs found.</td></tr>
                ) : logs.map((log, idx) => (
                  <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-3 text-slate-400">{page * 20 + idx + 1}</td>
                    <td className="px-4 py-3 font-medium text-slate-700">{new Date(log.createdAt).toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800">{log.userEmail || '—'}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider"
                        style={{ background: `${moduleColor[log.module] || '#64748b'}15`, color: moduleColor[log.module] || '#64748b', border: `1px solid ${moduleColor[log.module] || '#64748b'}30` }}
                      >
                        {log.module}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-700">{log.action}</td>
                    <td className="px-4 py-3 text-slate-500 whitespace-normal min-w-[200px]">{log.description || '—'}</td>
                    <td className="px-4 py-3 text-slate-400">{log.ipAddress || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-100">
              <button 
                className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors" 
                disabled={page === 0} 
                onClick={() => setPage(p => p - 1)}>← Prev</button>
              <span className="text-sm font-medium text-slate-500">Page {page + 1} of {totalPages}</span>
              <button 
                className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors" 
                disabled={page >= totalPages - 1} 
                onClick={() => setPage(p => p + 1)}>Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminAuditPage;
