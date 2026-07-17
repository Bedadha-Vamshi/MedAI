import React, { useEffect, useState } from 'react';
import { getNotifications, markNotificationRead, deleteNotification } from '../services/adminService';

const TYPE_COLORS = {
  LOW_STOCK: { bg: '#fffbeb', border: '#fcd34d', text: '#d97706', icon: '⚠️' },
  OUT_OF_STOCK: { bg: '#fef2f2', border: '#fecaca', text: '#dc2626', icon: '🚫' },
  INFO: { bg: '#eff6ff', border: '#bfdbfe', text: '#2563eb', icon: 'ℹ️' },
  SYSTEM: { bg: '#f5f3ff', border: '#ddd6fe', text: '#7c3aed', icon: '⚙️' },
};

const AdminNotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  const load = async () => {
    try {
      const res = await getNotifications();
      setNotifications(res.data || []);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleRead = async (id) => {
    await markNotificationRead(id);
    setNotifications(n => n.map(x => x.id === id ? { ...x, read: true } : x));
  };

  const handleDelete = async (id) => {
    await deleteNotification(id);
    setNotifications(n => n.filter(x => x.id !== id));
  };

  const handleMarkAllRead = async () => {
    const unread = notifications.filter(n => !n.read);
    await Promise.all(unread.map(n => markNotificationRead(n.id)));
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const filtered = filter === 'ALL'
    ? notifications
    : filter === 'UNREAD'
      ? notifications.filter(n => !n.read)
      : notifications.filter(n => n.type === filter);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Notifications</h1>
          <p className="text-sm text-slate-500 mt-1">{unreadCount} unread of {notifications.length} total</p>
        </div>
        {unreadCount > 0 && (
          <button className="px-4 py-2 bg-slate-800 text-white rounded-lg text-sm font-medium hover:bg-slate-700 transition-colors shadow-sm flex items-center gap-2" onClick={handleMarkAllRead}>
            <span>✓</span> Mark All as Read
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-2 pb-2 overflow-x-auto border-b border-slate-200 no-scrollbar">
        {['ALL','UNREAD','LOW_STOCK','OUT_OF_STOCK','INFO','SYSTEM'].map(f => (
          <button
            key={f}
            className={`whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === f ? 'bg-slate-800 text-white shadow-sm' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}
            onClick={() => setFilter(f)}
          >
            {f.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center h-64 space-y-4">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-slate-800"></div>
          <p className="text-slate-500 font-medium">Loading notifications…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 bg-white rounded-xl border border-slate-100 shadow-sm text-center">
          <div className="text-5xl mb-4 opacity-50">🔔</div>
          <h3 className="text-lg font-semibold text-slate-800">No notifications</h3>
          <p className="text-slate-500 mt-1">You're all caught up!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(n => {
            const style = TYPE_COLORS[n.type] || TYPE_COLORS['INFO'];
            return (
              <div
                key={n.id}
                className={`group flex gap-4 p-5 rounded-xl border bg-white shadow-sm transition-all hover:shadow-md cursor-pointer relative overflow-hidden ${!n.read ? 'border-l-4' : 'opacity-75'}`}
                style={{ 
                  borderLeftColor: !n.read ? style.text : 'transparent',
                  borderColor: n.read ? '#f1f5f9' : undefined
                }}
                onClick={() => !n.read && handleRead(n.id)}
              >
                {!n.read && <div className="absolute top-0 right-0 w-2 h-2 rounded-full m-4" style={{ background: style.text }} />}
                
                <div className="flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-full text-xl" style={{ background: style.bg, color: style.text, border: `1px solid ${style.border}` }}>
                  {style.icon}
                </div>
                
                <div className="flex-1 pr-12">
                  <div className="font-semibold text-slate-800">{n.title}</div>
                  <div className="text-sm text-slate-600 mt-1">{n.message}</div>
                  <div className="flex items-center gap-3 mt-3">
                    <span className="px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider" style={{ background: style.bg, color: style.text }}>
                      {n.type?.replace(/_/g, ' ')}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">{new Date(n.createdAt).toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity absolute right-4 top-1/2 -translate-y-1/2">
                  {!n.read && (
                    <button
                      className="p-2 rounded-lg bg-slate-50 hover:bg-slate-100 text-green-600 transition-colors border border-slate-200"
                      onClick={(e) => { e.stopPropagation(); handleRead(n.id); }}
                      title="Mark as read"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </button>
                  )}
                  <button
                    className="p-2 rounded-lg bg-slate-50 hover:bg-red-50 text-red-500 hover:text-red-600 transition-colors border border-slate-200"
                    onClick={(e) => { e.stopPropagation(); handleDelete(n.id); }}
                    title="Delete"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminNotificationsPage;
