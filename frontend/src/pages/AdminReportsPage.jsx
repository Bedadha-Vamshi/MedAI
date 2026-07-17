import React, { useEffect, useState } from 'react';
import { getDashboardStats } from '../services/adminService';
import ChartCard from '../components/admin/ChartCard';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ComposedChart
} from 'recharts';

const toChartData = (arr = [], xKey = 'month', yKey = 'value') =>
  arr.map(d => ({ [xKey]: d.label, [yKey]: typeof d.value === 'number' ? d.value : parseFloat(d.value) || 0 }));

const AdminReportsPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats()
      .then(res => setStats(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-64 space-y-4">
      <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-slate-800"></div>
      <p className="text-slate-500 font-medium">Loading Reports…</p>
    </div>
  );
  if (!stats) return <div className="text-red-500 text-center p-4 bg-red-50 rounded-lg border border-red-100">Failed to load reports.</div>;

  const { monthlyRevenue = [], monthlyOrders = [], topSellingMedicines = [],
    categoryDistribution = [], orderStatusDistribution = [] } = stats;

  const revenueData = toChartData(monthlyRevenue, 'month', 'revenue');
  const ordersData  = toChartData(monthlyOrders,  'month', 'orders');
  const topMedsData = toChartData(topSellingMedicines, 'name', 'quantity');
  const catData     = categoryDistribution.map(d => ({ category: d.label, count: typeof d.value === 'number' ? d.value : parseInt(d.value) || 0 }));
  const statusData  = orderStatusDistribution.map(d => ({ status: d.label, count: typeof d.value === 'number' ? d.value : parseInt(d.value) || 0 }));

  // Merge revenue + orders
  const combined = revenueData.map((r, i) => ({
    month: r.month,
    revenue: r.revenue,
    orders: ordersData[i]?.orders || 0,
  }));

  const maxCat    = Math.max(...catData.map(c => c.count), 1);
  const maxStatus = Math.max(...statusData.map(s => s.count), 1);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col gap-1 mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Reports & Analytics</h1>
        <p className="text-sm text-slate-500">Business performance insights and trends</p>
      </div>

      {/* Revenue + Orders Combined */}
      <ChartCard title="Revenue vs Orders" subtitle="Month-by-month combined performance">
        <ResponsiveContainer width="100%" height={300}>
          <ComposedChart data={combined}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="month" stroke="#94a3b8" tick={{ fill: '#64748b', fontSize: 11 }} />
            <YAxis yAxisId="left"  stroke="#94a3b8" tick={{ fill: '#64748b', fontSize: 11 }} />
            <YAxis yAxisId="right" orientation="right" stroke="#94a3b8" tick={{ fill: '#64748b', fontSize: 11 }} />
            <Tooltip
              contentStyle={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', color: '#1e293b', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              formatter={(val, name) => [name === 'revenue' ? `₹₹{(parseFloat(val) * 83).toFixed(2)}` : val, name]}
            />
            <Legend wrapperStyle={{ color: '#64748b', fontSize: 12 }} />
            <Bar yAxisId="left" dataKey="orders" fill="#8b5cf6" radius={[4,4,0,0]} name="Orders" />
            <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="#22c55e" strokeWidth={2} dot={{ fill: '#22c55e' }} name="Revenue (₹)" />
          </ComposedChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Growth */}
        <ChartCard title="Revenue Growth" subtitle="Cumulative monthly revenue">
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="revArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" stroke="#94a3b8" tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis stroke="#94a3b8" tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', color: '#1e293b', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                formatter={(v) => [`₹₹{(parseFloat(v) * 83).toFixed(2)}`, 'Revenue']}
              />
              <Area type="monotone" dataKey="revenue" stroke="#22c55e" fill="url(#revArea)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Top Medicines */}
        <ChartCard title="Top Selling Medicines" subtitle="Ranked by quantity sold">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={topMedsData.slice(0, 8)} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis type="number" stroke="#94a3b8" tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis dataKey="name" type="category" width={120} stroke="#94a3b8" tick={{ fill: '#64748b', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', color: '#1e293b', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              <Bar dataKey="quantity" fill="#3b82f6" radius={[0,4,4,0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Distribution */}
        <ChartCard title="Sales by Category" subtitle="Medicine category breakdown">
          <div className="space-y-4 mt-2">
            {catData.map((cat, i) => (
              <div key={cat.category} className="flex items-center gap-4">
                <span className="w-1/3 text-sm font-medium text-slate-700 truncate">{cat.category}</span>
                <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${Math.min(100, (cat.count / maxCat) * 100)}%`, background: `hsl(${i * 55}, 70%, 55%)` }} />
                </div>
                <span className="w-12 text-right text-sm text-slate-600 font-semibold">{cat.count}</span>
              </div>
            ))}
            {catData.length === 0 && <p className="text-slate-500 text-center py-8">No category data yet.</p>}
          </div>
        </ChartCard>

        {/* Order Status */}
        <ChartCard title="Order Status Summary" subtitle="Breakdown by fulfillment status">
          <div className="space-y-4 mt-2">
            {statusData.map((s) => {
              const colors = { PENDING: '#f59e0b', PROCESSING: '#3b82f6', SHIPPED: '#8b5cf6', DELIVERED: '#22c55e', CANCELLED: '#ef4444', CONFIRMED: '#06b6d4' };
              const c = colors[s.status] || '#64748b';
              return (
                <div key={s.status} className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />
                  <span className="w-1/4 text-sm font-medium text-slate-700 capitalize">{s.status.toLowerCase()}</span>
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (s.count / maxStatus) * 100)}%`, background: c }} />
                  </div>
                  <span className="w-10 text-right text-sm text-slate-600 font-semibold">{s.count}</span>
                </div>
              );
            })}
            {statusData.length === 0 && <p className="text-slate-500 text-center py-8">No order data yet.</p>}
          </div>
        </ChartCard>
      </div>
    </div>
  );
};

export default AdminReportsPage;
