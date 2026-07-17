import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { 
  LayoutDashboard, Package, Pill, Tags, FileText, 
  LineChart, Search, Bell, Ticket, Gift, Home, 
  ChevronLeft, ChevronRight, X 
} from 'lucide-react';

const navItems = [
  { to: '/admin/dashboard',     label: 'Dashboard',    icon: LayoutDashboard, roles: ['ADMIN','MANAGER'] },
  { to: '/admin/inventory',     label: 'Inventory',    icon: Package,         roles: ['ADMIN','MANAGER'] },
  { to: '/admin/medicines',     label: 'Medicines',    icon: Pill,            roles: ['ADMIN'] },
  { to: '/admin/categories',    label: 'Categories',   icon: Tags,            roles: ['ADMIN'] },
  { to: '/admin/prescriptions', label: 'Prescriptions',icon: FileText,        roles: ['ADMIN','MANAGER'] },
  { to: '/admin/reports',       label: 'Reports',      icon: LineChart,       roles: ['ADMIN','MANAGER'] },
  { to: '/admin/audit',         label: 'Audit Logs',   icon: Search,          roles: ['ADMIN','MANAGER'] },
  { to: '/admin/notifications', label: 'Notifications',icon: Bell,            roles: ['ADMIN','MANAGER'] },
  { to: '/admin/coupons',       label: 'Coupons',      icon: Ticket,          roles: ['ADMIN'] },
  { to: '/admin/offers',        label: 'Offers',       icon: Gift,            roles: ['ADMIN'] },
];

const AdminSidebar = ({ collapsed, onToggle, mobileOpen, setMobileOpen }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const role = user?.role || '';

  const visibleItems = navItems.filter(item => item.roles.includes(role));

  return (
    <>
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside 
        className={`fixed lg:static inset-y-0 left-0 z-50 flex flex-col bg-slate-900 text-slate-300 transition-all duration-300 ease-in-out
          ${collapsed ? 'w-20' : 'w-64'} 
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="h-20 flex items-center justify-between px-4 bg-slate-950 border-b border-slate-800 shrink-0">
          {!collapsed && (
            <div className="flex items-center gap-3 overflow-hidden whitespace-nowrap">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center text-white shrink-0 shadow-lg">
                <Pill className="w-6 h-6" />
              </div>
              <div>
                <div className="font-extrabold text-white text-lg tracking-tight">PharmaCare</div>
                <div className="text-[10px] font-bold text-brand-400 uppercase tracking-widest">Admin Panel</div>
              </div>
            </div>
          )}
          {collapsed && (
            <div className="w-full flex justify-center">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center text-white shadow-lg">
                <Pill className="w-6 h-6" />
              </div>
            </div>
          )}
          <button 
            className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0" 
            onClick={onToggle}
          >
            {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
          <button 
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0" 
            onClick={() => setMobileOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1 custom-scrollbar">
          {visibleItems.map(item => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) => `
                  flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group
                  ${isActive 
                    ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20 font-bold' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white font-medium'
                  }
                  ${collapsed ? 'justify-center' : ''}
                `}
                title={collapsed ? item.label : ''}
              >
                <Icon className={`w-5 h-5 shrink-0 ${collapsed ? '' : 'group-hover:scale-110 transition-transform'}`} />
                {!collapsed && <span className="whitespace-nowrap">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 bg-slate-950/50 shrink-0">
          <button 
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all text-slate-400 hover:bg-slate-800 hover:text-white font-medium
              ${collapsed ? 'justify-center' : ''}
            `} 
            onClick={() => navigate('/')}
            title={collapsed ? 'Back to Store' : ''}
          >
            <Home className="w-5 h-5 shrink-0" />
            {!collapsed && <span>Back to Store</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
