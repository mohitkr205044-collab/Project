import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import Skeleton from '../components/common/Skeleton';
import {
  Settings,
  Users,
  ShieldAlert,
  Database,
  Save,
  CheckCircle,
  AlertTriangle,
  Play,
  ToggleLeft,
  XCircle,
  HelpCircle
} from 'lucide-react';

const AdminSettings = () => {
  const { user, isAdmin } = useAuth();
  const { addToast } = useNotification();

  const [activeTab, setActiveTab] = useState('settings'); // settings, users, logs
  const [loading, setLoading] = useState(true);

  // CRM Settings States
  const [settings, setSettings] = useState({
    systemName: '',
    companyName: '',
    currency: 'USD',
    allowUserRegistration: true,
    leadAutoAssignment: false,
    themeColor: 'indigo'
  });

  // Users List States
  const [usersList, setUsersList] = useState([]);
  
  // Audit Logs States
  const [auditLogs, setAuditLogs] = useState([]);

  const fetchTabDetails = async () => {
    try {
      setLoading(true);
      if (activeTab === 'settings') {
        const res = await axios.get('/api/users/settings');
        if (res.data?.success) setSettings(res.data.data);
      } else if (activeTab === 'users') {
        const res = await axios.get('/api/users');
        if (res.data?.success) setUsersList(res.data.data);
      } else {
        const res = await axios.get('/api/users/audit-logs');
        if (res.data?.success) setAuditLogs(res.data.data);
      }
    } catch (err) {
      addToast(`Failed to load admin details for ${activeTab}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin()) {
      fetchTabDetails();
    }
  }, [activeTab]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.put('/api/users/settings', settings);
      if (res.data?.success) {
        addToast('CRM configuration settings saved', 'success');
        // Trigger page refresh to sync navbar branding name
        window.location.reload();
      }
    } catch (err) {
      addToast('Failed to update system configs', 'error');
    }
  };

  const handleUpdateUserStatus = async (id, status) => {
    try {
      const res = await axios.put(`/api/users/${id}`, { status });
      if (res.data?.success) {
        addToast('User status updated', 'success');
        setUsersList(prev => prev.map(u => u._id === id ? { ...u, status } : u));
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Error updating user status', 'error');
    }
  };

  const handleUpdateUserRole = async (id, role) => {
    try {
      const res = await axios.put(`/api/users/${id}`, { role });
      if (res.data?.success) {
        addToast('User role and permissions updated', 'success');
        setUsersList(prev => prev.map(u => u._id === id ? { ...u, role, permissions: res.data.data.permissions } : u));
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Error updating user role', 'error');
    }
  };

  if (!isAdmin()) {
    return (
      <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 p-6 rounded-2xl flex flex-col items-center justify-center text-center space-y-4 max-w-md mx-auto my-12">
        <ShieldAlert className="w-12 h-12 text-rose-500" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Admin Privileges Required</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Only users assigned the Admin role can access system configurations, logs, or audit logs.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white font-sans">
          Admin Settings Center
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Modify brand metadata, configure user account activation states, and inspect audit activity streams.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Navigation Sidebar Controls */}
        <div className="lg:col-span-1 space-y-2.5">
          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full text-left px-4 py-3 text-xs font-bold uppercase tracking-wider rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'settings'
                ? 'bg-brand-500 text-white shadow-md shadow-brand-500/10'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50'
            }`}
          >
            <Settings className="w-4 h-4" /> System Configs
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`w-full text-left px-4 py-3 text-xs font-bold uppercase tracking-wider rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'users'
                ? 'bg-brand-500 text-white shadow-md shadow-brand-500/10'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50'
            }`}
          >
            <Users className="w-4 h-4" /> Manage Employee Accounts
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`w-full text-left px-4 py-3 text-xs font-bold uppercase tracking-wider rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'logs'
                ? 'bg-brand-500 text-white shadow-md shadow-brand-500/10'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50'
            }`}
          >
            <Database className="w-4 h-4" /> System Audit Logs
          </button>
        </div>

        {/* Tab Detail Pane */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-6 w-1/3" />
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-10 w-full" count={3} />
            </div>
          ) : (
            <>
              {/* Tab 1 CRM Settings */}
              {activeTab === 'settings' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-base">CRM System Configuration Settings</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Customize global branding variables and registration features.</p>
                  </div>
                  
                  <form onSubmit={handleSaveSettings} className="space-y-5 text-xs max-w-xl">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-slate-500 font-semibold">Workspace Name</label>
                        <input
                          type="text"
                          required
                          value={settings.systemName}
                          onChange={(e) => setSettings({ ...settings, systemName: e.target.value })}
                          className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-slate-500 font-semibold">Company Registered Name</label>
                        <input
                          type="text"
                          required
                          value={settings.companyName}
                          onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
                          className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-2">
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          id="allowUserRegistration"
                          checked={settings.allowUserRegistration}
                          onChange={(e) => setSettings({ ...settings, allowUserRegistration: e.target.checked })}
                          className="w-4 h-4 text-brand-500 bg-slate-100 rounded focus:ring-brand-500"
                        />
                        <label htmlFor="allowUserRegistration" className="text-slate-700 dark:text-slate-300 font-semibold select-none cursor-pointer">
                          Allow Open Registration
                        </label>
                      </div>
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          id="leadAutoAssignment"
                          checked={settings.leadAutoAssignment}
                          onChange={(e) => setSettings({ ...settings, leadAutoAssignment: e.target.checked })}
                          className="w-4 h-4 text-brand-500 bg-slate-100 rounded focus:ring-brand-500"
                        />
                        <label htmlFor="leadAutoAssignment" className="text-slate-700 dark:text-slate-300 font-semibold select-none cursor-pointer">
                          Enable Lead Auto-Assignment
                        </label>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-xl text-xs"
                    >
                      <Save className="w-4 h-4" /> Save System Configs
                    </button>
                  </form>
                </div>
              )}

              {/* Tab 2 Manage Users */}
              {activeTab === 'users' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-base">Employee Access Management</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Deactivate accounts, assign roles, and modify default permissions.</p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-800">
                        <tr>
                          <th className="px-4 py-3 font-semibold text-slate-750">Name / Email</th>
                          <th className="px-4 py-3 font-semibold text-slate-755">Access Role</th>
                          <th className="px-4 py-3 font-semibold text-slate-760">Active Status</th>
                          <th className="px-4 py-3 font-semibold text-slate-765">Granted Permissions Count</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {usersList.map(emp => (
                          <tr key={emp._id} className="hover:bg-slate-50/50">
                            <td className="px-4 py-3">
                              <span className="font-bold text-slate-800 dark:text-white block">{emp.name}</span>
                              <span className="text-[10px] text-slate-450 block">{emp.email}</span>
                            </td>
                            <td className="px-4 py-3">
                              <select
                                value={emp.role}
                                onChange={(e) => handleUpdateUserRole(emp._id, e.target.value)}
                                className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-1 rounded font-semibold text-[11px]"
                              >
                                <option value="Admin">Admin</option>
                                <option value="Sales Manager">Sales Manager</option>
                                <option value="Sales Executive">Sales Executive</option>
                              </select>
                            </td>
                            <td className="px-4 py-3">
                              <select
                                value={emp.status}
                                onChange={(e) => handleUpdateUserStatus(emp._id, e.target.value)}
                                className={`border border-slate-200 dark:border-slate-700 p-1 rounded font-bold text-[11px] ${
                                  emp.status === 'Active' ? 'text-emerald-600 bg-emerald-500/5' : 'text-rose-600 bg-rose-500/5'
                                }`}
                              >
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                              </select>
                            </td>
                            <td className="px-4 py-3 font-mono font-bold text-slate-500">
                              {emp.permissions?.length} permission modules
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Tab 3 System Logs */}
              {activeTab === 'logs' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-base">CRM System Audit Logs</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Historical registry of all user actions (deletions, creations, status toggles).</p>
                  </div>

                  <div className="max-h-[350px] overflow-y-auto space-y-2 border border-slate-100 dark:border-slate-800 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50">
                    {auditLogs.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-6">No audit activities recorded.</p>
                    ) : (
                      auditLogs.map((log, idx) => (
                        <div key={log._id || idx} className="text-xs bg-white dark:bg-slate-800 p-3 border border-slate-200 dark:border-slate-750 rounded-xl">
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                              <Play className="w-3 h-3 fill-indigo-500 text-indigo-500 shrink-0" />
                              {log.action}
                            </span>
                            <span className="text-[9px] text-slate-400">
                              {new Date(log.createdAt).toLocaleDateString()} at {new Date(log.createdAt).toLocaleTimeString()}
                            </span>
                          </div>
                          <p className="text-slate-500 leading-snug">{log.description}</p>
                          <div className="mt-1 text-[9px] text-slate-400">
                            Triggered by: <span className="font-semibold text-slate-500 dark:text-slate-350">{log.userName}</span> {log.ipAddress && `| IP: ${log.ipAddress}`}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
