import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  Building2,
  KanbanSquare,
  Activity,
  Mail,
  BarChart3,
  Settings,
  LogOut,
  X,
  Compass
} from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user, logout, isManager, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard, roleRequired: false },
    { name: 'Leads', path: '/leads', icon: Compass, roleRequired: false },
    { name: 'Customers', path: '/customers', icon: Users, roleRequired: false },
    { name: 'Sales Pipeline', path: '/pipeline', icon: KanbanSquare, roleRequired: false },
    { name: 'Activities', path: '/activities', icon: Activity, roleRequired: false },
    { name: 'Email System', path: '/emails', icon: Mail, roleRequired: false },
    { name: 'Reports & Analytics', path: '/reports', icon: BarChart3, managerOnly: true },
    { name: 'Admin Settings', path: '/settings', icon: Settings, adminOnly: true },
  ];

  const filteredNavItems = navItems.filter(item => {
    if (item.adminOnly && !isAdmin()) return false;
    if (item.managerOnly && !isManager()) return false;
    return true;
  });

  return (
    <>
      {/* Mobile Sidebar Backdrop */}
      {isOpen && (
        <div
          onClick={toggleSidebar}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-slate-900 text-slate-400 border-r border-slate-800 transition-transform duration-300 lg:translate-x-0 lg:static flex flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header Branding */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-brand-500 text-white">
              <Compass className="w-6 h-6 animate-pulse-slow" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white font-sans">
              Apex<span className="text-brand-400">CRM</span>
            </span>
          </div>
          <button
            onClick={toggleSidebar}
            className="p-1 rounded-lg hover:bg-slate-800 lg:hidden text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Card info */}
        <div className="p-4 mx-4 mt-6 mb-4 rounded-xl bg-slate-800/40 border border-slate-800">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Log In As</p>
          <h4 className="mt-1 text-sm font-bold text-white truncate">{user?.name}</h4>
          <span className="inline-flex mt-1.5 px-2 py-0.5 text-xs font-semibold rounded bg-brand-500/10 text-brand-400 border border-brand-500/20">
            {user?.role}
          </span>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {filteredNavItems.map(item => (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={() => {
                if (window.innerWidth < 1024) toggleSidebar();
              }}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20'
                    : 'hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <item.icon className="w-5 h-5 shrink-0" />
              {item.name}
            </NavLink>
          ))}
        </nav>

        {/* Footer Log Out */}
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 text-sm font-medium text-slate-400 hover:text-white hover:bg-rose-500/10 hover:border-rose-500/20 border border-transparent rounded-xl transition-all"
          >
            <LogOut className="w-5 h-5 shrink-0 text-slate-500 hover:text-rose-500" />
            Logout Session
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
