import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useNotification } from '../../context/NotificationContext';
import axios from 'axios';
import {
  Menu,
  Sun,
  Moon,
  Bell,
  User,
  Check,
  Circle,
  FileText
} from 'lucide-react';

const Navbar = ({ toggleSidebar }) => {
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { addToast } = useNotification();
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [systemName, setSystemName] = useState('ApexCRM Enterprise');

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      const res = await axios.get('/api/notifications');
      if (res.data?.success) {
        setNotifications(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching notifications', err);
    }
  };

  // Fetch settings for system branding name
  const fetchSettings = async () => {
    try {
      const res = await axios.get('/api/users/settings');
      if (res.data?.success && res.data.data.systemName) {
        setSystemName(res.data.data.systemName);
      }
    } catch (err) {
      // Quiet fail - default is fine
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
      fetchSettings();
      // Poll notifications every 45s
      const timer = setInterval(fetchNotifications, 45000);
      return () => clearInterval(timer);
    }
  }, [user]);

  const markAllRead = async () => {
    try {
      const res = await axios.put('/api/notifications/all');
      if (res.data?.success) {
        addToast('All notifications marked as read', 'success');
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      }
    } catch (err) {
      addToast('Failed to mark read', 'error');
    }
  };

  const markSingleRead = async (id) => {
    try {
      const res = await axios.put(`/api/notifications/${id}`);
      if (res.data?.success) {
        setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 transition-colors">
      {/* Mobile Toggle & Branding */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden text-slate-500 dark:text-slate-400"
        >
          <Menu className="w-6 h-6" />
        </button>
        <h2 className="hidden sm:block text-lg font-bold text-slate-800 dark:text-white font-sans tracking-tight">
          {systemName}
        </h2>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-4">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
          title="Toggle Theme"
        >
          {isDark ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Notifications Popover */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 text-[9px] font-bold text-white bg-rose-500 rounded-full flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <>
              <div 
                className="fixed inset-0 z-40 bg-transparent" 
                onClick={() => setShowNotifications(false)}
              />
              <div className="absolute right-0 mt-2 z-50 w-80 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-slideIn">
                <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800">
                  <span className="font-bold text-slate-800 dark:text-white">Notifications</span>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllRead}
                      className="text-xs font-semibold text-brand-500 hover:text-brand-600 flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" /> Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-sm text-slate-400">
                      No notifications yet.
                    </div>
                  ) : (
                    notifications.map(n => (
                      <div
                        key={n._id}
                        onClick={() => markSingleRead(n._id)}
                        className={`flex gap-3 p-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors ${
                          !n.isRead ? 'bg-slate-50/50 dark:bg-slate-800/25' : ''
                        }`}
                      >
                        <div className={`mt-0.5 p-1.5 rounded-lg shrink-0 ${
                          n.type === 'Task' ? 'bg-indigo-500/10 text-indigo-500' : 'bg-brand-500/10 text-brand-500'
                        }`}>
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-xs text-slate-700 dark:text-slate-300 leading-snug ${!n.isRead ? 'font-semibold' : ''}`}>
                            {n.message}
                          </p>
                          <span className="text-[10px] text-slate-400 block mt-1">
                            {new Date(n.createdAt).toLocaleDateString()} at {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        {!n.isRead && (
                          <div className="mt-1 shrink-0">
                            <Circle className="w-2.5 h-2.5 fill-brand-500 text-brand-500" />
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Vertical divider */}
        <div className="w-px h-6 bg-slate-200 dark:bg-slate-800" />

        {/* User Badge Info */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-brand-500 dark:text-brand-400 font-bold shrink-0">
            {user?.name ? user.name.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
          </div>
          <div className="hidden md:block text-left leading-none">
            <h5 className="text-sm font-semibold text-slate-800 dark:text-white truncate max-w-[120px]">
              {user?.name}
            </h5>
            <span className="text-[11px] text-slate-400 font-medium capitalize">
              {user?.role?.toLowerCase()}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
