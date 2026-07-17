import React, { useEffect, useState } from 'react';
import { getDashboardStats } from '../services/adminService';
import StatsCard from '../components/admin/StatsCard';
import ChartCard from '../components/admin/ChartCard';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const PIE_COLORS = ['#3b82f6','#22c55e','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#ec4899'];

// ChartDataPoint → { label, value } → recharts friendly
const toChartData = (arr = [], xKey = 'month', yKey = 'value') =>
  arr.map(d => ({ [xKey]: d.label, [yKey]: typeof d.value === 'number' ? d.value : parseFloat(d.value) || 0 }));

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboardStats()
      .then(res => setStats(res.data))
      .catch(() => setError('Failed to load dashboard data.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-500 rounded-full animate-spin mb-4" />
      <p className="text-slate-500 font-medium">Loading Dashboard…</p>
    </div>
  );
  
  if (error) return <div className="max-w-7xl mx-auto px-4 py-6 mt-10 bg-red-50 text-red-600 rounded-2xl border border-red-100">{error}</div>;

  if (!stats) return <div className="max-w-7xl mx-auto px-4 py-6 mt-10 bg-slate-50 text-slate-500 rounded-2xl border border-slate-200 text-center">No data available.</div>;

  const { cards = {}, monthlyRevenue = [], monthlyOrders = [], topSellingMedicines = [],
    categoryDistribution = [], orderStatusDistribution = [], recentOrders = [] } = stats;

  const revenueData   = toChartData(monthlyRevenue, 'month', 'revenue');
  const ordersData    = toChartData(monthlyOrders,  'month', 'orders');
  const topMedsData   = toChartData(topSellingMedicines, 'name', 'quantity');
  const catData       = categoryDistribution.map(d => ({ category: d.label, count: typeof d.value === 'number' ? d.value : parseInt(d.value) || 0 }));
  const statusData    = orderStatusDistribution.map(d => ({ status: d.label, count: typeof d.value === 'number' ? d.value : parseInt(d.value) || 0 }));

  const totalUsers = (cards.registeredUsers || 0) + (cards.managers || 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900">Dashboard Overview</h1>
        <p className="text-slate-500 mt-1">Real-time insights across PharmaCare AI</p>
      </div>

      {/* ── Stats Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
        <StatsCard title="Total Revenue" value={parseFloat(cards.totalRevenue || 0).toFixed(2)}
          icon="💰" color="#22c55e" prefix="₹" trendLabel="All time earnings" />
        <StatsCard title="Total Orders" value={cards.totalOrders || 0}
          icon="🛒" color="#3b82f6" trendLabel="All orders placed" />
        <StatsCard title="Registered Users" value={totalUsers}
          icon="👥" color="#8b5cf6" trendLabel="Active accounts" />
        <StatsCard title="Total Medicines" value={cards.totalMedicines || 0}
          icon="💊" color="#06b6d4" trendLabel="In catalogue" />
        <StatsCard title="Pending Prescriptions" value={cards.pendingPrescriptions || 0}
          icon="📋" color="#f59e0b" trendLabel="Awaiting review" />
        <StatsCard title="Low Stock Items" value={cards.lowStockMedicines || 0}
          icon="⚠️" color="#ef4444" trendLabel="Below minimum" />
      </div>

      {/* ── Charts Row 1 ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <ChartCard title="Revenue by Month" subtitle="Monthly revenue trend (₹)">
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="month" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: 'rgba(15,23,42,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#e2e8f0' }}
                formatter={(v) => [`₹₹{(parseFloat(v) * 83).toFixed(2)}`, 'Revenue']} />
              <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fill="url(#revGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Orders by Month" subtitle="Monthly order volume">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={ordersData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="month" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: 'rgba(15,23,42,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#e2e8f0' }} />
              <Bar dataKey="orders" fill="#8b5cf6" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* ── Charts Row 2 ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <ChartCard title="Medicines by Category" subtitle="Stock distribution">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={catData} dataKey="count" nameKey="category" cx="50%" cy="50%"
                innerRadius={55} outerRadius={90} paddingAngle={3}>
                {catData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: 'rgba(15,23,42,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#e2e8f0' }} />
              <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Order Status" subtitle="Breakdown by status">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={statusData} dataKey="count" nameKey="status" cx="50%" cy="50%"
                outerRadius={90} paddingAngle={3}>
                {statusData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: 'rgba(15,23,42,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#e2e8f0' }} />
              <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Top Selling Medicines" subtitle="By quantity sold">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={topMedsData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis type="number" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis dataKey="name" type="category" width={110} stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: 'rgba(15,23,42,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#e2e8f0' }} />
              <Bar dataKey="quantity" fill="#22c55e" radius={[0,4,4,0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* ── Recent Orders Table ── */}
      <ChartCard title="Recent Orders" subtitle="Last 5 transactions">
        <div className="overflow-x-auto bg-white rounded-2xl shadow-sm border border-slate-200 mt-4">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-semibold">Order ID</th>
                <th className="px-6 py-4 font-semibold">Customer</th>
                <th className="px-6 py-4 font-semibold">Amount</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentOrders.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-500">No orders yet.</td></tr>
              ) : recentOrders.map(order => (
                <tr key={order.id} className="hover:bg-slate-50/50">
                  <td className="px-6 py-4 font-medium text-slate-900">#{order.id}</td>
                  <td className="px-6 py-4 text-slate-700">{order.userName || order.userId}</td>
                  <td className="px-6 py-4 font-bold text-slate-900">₹{(parseFloat(order.finalAmount || order.totalAmount || 0) * 83).toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                      (order.orderStatus || order.status) === 'DELIVERED' ? 'bg-emerald-100 text-emerald-700' :
                      (order.orderStatus || order.status) === 'PENDING' ? 'bg-amber-100 text-amber-700' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {order.orderStatus || order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">{new Date(order.createdAt || order.orderDate).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartCard>
    </div>
  );
};

export default AdminDashboard;
