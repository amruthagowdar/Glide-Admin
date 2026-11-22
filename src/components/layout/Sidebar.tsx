import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Users,
  Car,
  Route,
  CreditCard,
  Wallet,
  Percent,
  DollarSign,
  ArrowUpCircle,
  BarChart3,
  Bell,
  FileText,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Zap,
  UserCheck,
  Undo2,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuth } from '../../contexts/AuthContext';
import { getInitials } from '../../lib/utils';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, to: '/' },
  { label: 'Customers', icon: UserCheck, to: '/customers' },
  { label: 'Companies', icon: Building2, to: '/companies' },
  { label: 'Drivers', icon: Users, to: '/drivers' },
  { label: 'Vehicles', icon: Car, to: '/vehicles' },
  { label: 'Trips', icon: Route, to: '/trips' },
  { label: 'Payments', icon: CreditCard, to: '/payments' },
  { label: 'Refunds', icon: Undo2, to: '/refunds' },
  { label: 'Wallets', icon: Wallet, to: '/wallets' },
  { label: 'Commission', icon: Percent, to: '/commission' },
  { label: 'Payables', icon: DollarSign, to: '/payables' },
  { label: 'Payouts', icon: ArrowUpCircle, to: '/payouts' },
  { label: 'Reports', icon: BarChart3, to: '/reports' },
  { label: 'Notifications', icon: Bell, to: '/notifications' },
  { label: 'Audit Logs', icon: FileText, to: '/audit' },
  { label: 'Settings', icon: Settings, to: '/settings' },
];

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggle }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside
      className={cn(
        'flex flex-col bg-primary border-r border-white/10 transition-all duration-200 flex-shrink-0',
        collapsed ? 'w-16' : 'w-60'
      )}
      style={{ minHeight: '100vh' }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
        <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
          <Zap size={16} className="text-white" />
        </div>
        {!collapsed && (
          <div>
            <span className="text-white font-bold text-base tracking-tight">Chalo</span>
            <span className="text-amber-400 text-xs font-medium block leading-none">
              Admin Portal
            </span>
          </div>
        )}
        <button
          onClick={onToggle}
          className="ml-auto p-1 rounded text-slate-400 hover:text-white hover:bg-white/10 transition-colors flex-shrink-0"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-2 space-y-0.5 overflow-y-auto">
        {navItems.map(({ label, icon: Icon, to }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'sidebar-link',
                isActive && 'active',
                collapsed && 'justify-center px-2'
              )
            }
            title={collapsed ? label : undefined}
          >
            <Icon size={18} className="flex-shrink-0" />
            {!collapsed && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="border-t border-white/10 p-3">
        <div
          className={cn(
            'flex items-center gap-3',
            collapsed && 'justify-center'
          )}
        >
          <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {user ? getInitials(user.email) : 'A'}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-white text-xs font-medium truncate">
                {user?.email}
              </p>
              <p className="text-slate-400 text-xs truncate">{user?.role}</p>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={handleLogout}
              className="text-slate-400 hover:text-red-400 transition-colors p-1"
              title="Logout"
            >
              <LogOut size={15} />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};
