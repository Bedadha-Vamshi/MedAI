import React, { useState, useEffect, useRef } from 'react';
import { getNotifications, markNotificationRead, deleteNotification } from '../../services/adminService';
import { Bell, X, Info, AlertTriangle, ShieldAlert, Activity } from 'lucide-react';

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const load = async () => {
    try {
      const res = await getNotifications();
      setNotifications(res.data || []);
    } catch {}
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const unread = notifications.filter(n => !n.read).length;

  const handleRead = async (id) => {
    await markNotificationRead(id);
    setNotifications(n => n.map(x => x.id === id ? { ...x, read: true } : x));
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    await deleteNotification(id);
    setNotifications(n => n.filter(x => x.id !== id));
  };

  const getTypeStyle = (type) => {
    switch(type) {
      case 'OUT_OF_STOCK': return { bg: 'bg-red-100', text: 'text-red-600', icon: ShieldAlert };
      case 'LOW_STOCK': return { bg: 'bg-amber-100', text: 'text-amber-600', icon: AlertTriangle };
      case 'SYSTEM': return { bg: 'bg-purple-100', text: 'text-purple-600', icon: Activity };
      default: return { bg: 'bg-brand-100', text: 'text-brand-600', icon: Info };
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button 
        className="relative p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition-colors focus:outline-none" 
        onClick={() => setOpen(o => !o)}
      >
        <Bell className="w-6 h-6" />
        {unread > 0 && (
          <span className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white shadow-sm">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden z-50 animate-fade-in origin-top-right">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <span className="font-bold text-slate-900">Notifications</span>
            {unread > 0 && <span className="text-xs font-bold text-brand-600 bg-brand-50 px-2 py-1 rounded-md">{unread} new</span>}
          </div>
          
          <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
            {notifications.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm font-medium text-slate-500 flex flex-col items-center gap-2">
                <Bell className="w-8 h-8 text-slate-300" />
                All caught up!
              </div>
            ) : (
              <div className="divide-y divide-slate-50">
                {notifications.map(n => {
                  const style = getTypeStyle(n.type);
                  const Icon = style.icon;
                  return (
                    <div
                      key={n.id}
                      className={`relative p-4 flex gap-4 transition-colors cursor-pointer group ${n.read ? 'bg-white hover:bg-slate-50' : 'bg-brand-50/30 hover:bg-brand-50/50'}`}
                      onClick={() => !n.read && handleRead(n.id)}
                    >
                      {!n.read && <div className="absolute left-0 top-0 bottom-0 w-1 bg-brand-500" />}
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${style.bg} ${style.text}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className={`text-sm ${n.read ? 'font-semibold text-slate-700' : 'font-extrabold text-slate-900'} truncate pr-6`}>
                          {n.title}
                        </div>
                        <div className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                          {n.message}
                        </div>
                        <div className="text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-wider">
                          {new Date(n.createdAt).toLocaleString()}
                        </div>
                      </div>
                      <button 
                        className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
                        onClick={(e) => handleDelete(e, n.id)}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          
          {notifications.length > 0 && (
            <div className="p-3 bg-slate-50 border-t border-slate-100 text-center">
              <button className="text-xs font-bold text-brand-600 hover:text-brand-700 hover:underline">
                View all activity
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
