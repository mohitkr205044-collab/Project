import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Skeleton from '../components/common/Skeleton';
import {
  TrendingUp,
  Compass,
  Users,
  DollarSign,
  Activity,
  ArrowUpRight,
  Phone,
  Mail,
  Calendar,
  Layers
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

const COLORS = ['#3b66e8', '#818cf8', '#34d399', '#f59e0b', '#f43f5e', '#a855f7'];

const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [monthlySales, setMonthlySales] = useState([]);
  const [leadSources, setLeadSources] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/reports/dashboard');
      if (res.data?.success) {
        const { stats, monthlySales, leadSources, recentActivities } = res.data.data;
        setStats(stats);
        setMonthlySales(monthlySales);
        setLeadSources(leadSources);
        setRecentActivities(recentActivities);
      }
    } catch (err) {
      console.error('Failed to load dashboard statistics', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'Call':
        return <Phone className="w-4 h-4 text-emerald-500" />;
      case 'Email':
        return <Mail className="w-4 h-4 text-blue-500" />;
      case 'Meeting':
        return <Calendar className="w-4 h-4 text-amber-500" />;
      case 'TaskLog':
      default:
        return <Activity className="w-4 h-4 text-purple-500" />;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-6 w-32" />
        </div>
        {/* KPI Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Skeleton className="h-28 w-full" count={4} />
        </div>
        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-[350px] lg:col-span-2 w-full" />
          <Skeleton className="h-[350px] w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Workspace Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Hello {user?.name}, here is your CRM pipeline overview for today.
          </p>
        </div>
        <div className="px-4 py-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 shrink-0 shadow-sm">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          Live Platform Database
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Leads */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Leads</span>
            <div className="p-2 rounded-xl bg-brand-500/10 text-brand-500">
              <Compass className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 dark:text-white">{stats?.totalLeads}</span>
            <span className="text-xs text-brand-600 bg-brand-50 dark:bg-brand-500/10 px-2 py-0.5 rounded-full font-semibold">
              {stats?.activeLeadsCount} active
            </span>
          </div>
        </div>

        {/* Active Customers */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Converted Customers</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-500">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 dark:text-white">{stats?.activeCustomers}</span>
            <span className="text-xs text-indigo-600 bg-indigo-50 dark:bg-indigo-500/10 px-2 py-0.5 rounded-full font-semibold">
              Accounts Managed
            </span>
          </div>
        </div>

        {/* Revenue */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Closed Revenue</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 dark:text-white">
              {formatCurrency(stats?.totalRevenue)}
            </span>
          </div>
        </div>

        {/* Conversion Rate */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Conversion Rate</span>
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-500">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 dark:text-white">{stats?.conversionRate}%</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {stats?.wonLeadsCount} won total
            </span>
          </div>
        </div>
      </div>

      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Revenue Graph */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Monthly Sales Pipeline</h3>
              <p className="text-xs text-slate-400 mt-0.5">Historical closed customer purchase totals</p>
            </div>
          </div>
          <div className="h-[280px]">
            {monthlySales.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">No sales transactions logged yet</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlySales} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b66e8" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#3b66e8" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      borderRadius: '8px',
                      color: '#ffffff',
                      border: 'none',
                      fontSize: '12px'
                    }}
                    formatter={(value) => [`$${value}`, 'Revenue']}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#3b66e8" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRevenue)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Lead Source Analytics */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div className="mb-4">
            <h3 className="font-bold text-slate-900 dark:text-white text-base font-sans">Lead Sources</h3>
            <p className="text-xs text-slate-400 mt-0.5">Leads count grouped by acquisition source</p>
          </div>
          <div className="h-[220px] relative flex items-center justify-center">
            {leadSources.length === 0 ? (
              <div className="text-sm text-slate-400">No lead sources found</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={leadSources}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="count"
                    nameKey="source"
                  >
                    {leadSources.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      borderRadius: '8px',
                      color: '#ffffff',
                      border: 'none',
                      fontSize: '12px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {leadSources.map((item, idx) => (
              <div key={item.source} className="flex items-center gap-1.5 truncate">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                />
                <span className="text-slate-500 dark:text-slate-400 truncate">{item.source}</span>
                <span className="font-bold text-slate-800 dark:text-white ml-auto">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activities Section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <h3 className="font-bold text-slate-900 dark:text-white text-base mb-6">Recent Business Activities</h3>
        
        <div className="space-y-6">
          {recentActivities.length === 0 ? (
            <p className="text-sm text-slate-400 py-4 text-center">No business logs recorded yet.</p>
          ) : (
            recentActivities.map(activity => (
              <div key={activity._id} className="flex gap-4 relative">
                {/* Icon wrapper */}
                <div className="relative z-10 p-2 h-10 w-10 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                  {getActivityIcon(activity.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                    <h5 className="text-sm font-bold text-slate-800 dark:text-white truncate">
                      {activity.subject}
                    </h5>
                    <span className="text-[10px] text-slate-400 font-medium shrink-0">
                      {new Date(activity.date).toLocaleDateString()} at {new Date(activity.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {activity.description}
                  </p>
                  
                  {/* Related tag and Author info */}
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    {activity.relatedTo && (
                      <span className="inline-flex px-2 py-0.5 rounded text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                        Regarding: {activity.relatedTo.name} ({activity.relatedTo.company})
                      </span>
                    )}
                    <span className="text-[10px] text-slate-400">
                      Logged by: <span className="font-semibold text-slate-500 dark:text-slate-300">{activity.assignedTo?.name}</span>
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
