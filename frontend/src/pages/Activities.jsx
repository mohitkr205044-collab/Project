import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import Skeleton from '../components/common/Skeleton';
import {
  Phone,
  Mail,
  Calendar,
  Clock,
  CheckCircle,
  Plus,
  AlertTriangle,
  Play,
  User,
  Compass,
  ArrowRight
} from 'lucide-react';

const Activities = () => {
  const { user } = useAuth();
  const { addToast } = useNotification();

  const [activities, setActivities] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [leadsList, setLeadsList] = useState([]);
  const [customersList, setCustomersList] = useState([]);
  const [usersList, setUsersList] = useState([]); // to assign tasks

  // Form inputs
  const [activityInputs, setActivityInputs] = useState({
    type: 'Call',
    subject: '',
    description: '',
    outcome: '',
    relatedTo: '',
    relatedModel: 'Lead'
  });

  const [taskInputs, setTaskInputs] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    dueDate: '',
    assignedTo: '',
    relatedTo: '',
    relatedModel: 'Lead'
  });

  const fetchPageData = async () => {
    try {
      setLoading(true);
      const [actRes, taskRes, leadsRes, custRes, usersRes] = await Promise.all([
        axios.get('/api/activities'),
        axios.get('/api/tasks'),
        axios.get('/api/leads?limit=100'),
        axios.get('/api/customers?limit=100'),
        axios.get('/api/users')
      ]);

      if (actRes.data?.success) setActivities(actRes.data.data);
      if (taskRes.data?.success) setTasks(taskRes.data.data);
      if (leadsRes.data?.success) setLeadsList(leadsRes.data.data);
      if (custRes.data?.success) setCustomersList(custRes.data.data);
      if (usersRes.data?.success) setUsersList(usersRes.data.data);
    } catch (err) {
      addToast('Error loading activity logs', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPageData();
  }, []);

  const handleLogActivity = async (e) => {
    e.preventDefault();
    if (!activityInputs.subject || !activityInputs.relatedTo) {
      addToast('Subject and Linked Contact are required to log an activity.', 'warning');
      return;
    }

    try {
      const res = await axios.post('/api/activities', activityInputs);
      if (res.data?.success) {
        addToast('Activity log recorded successfully', 'success');
        setActivityInputs({
          type: 'Call',
          subject: '',
          description: '',
          outcome: '',
          relatedTo: '',
          relatedModel: 'Lead'
        });
        fetchPageData();
      }
    } catch (err) {
      addToast('Failed to log activity event', 'error');
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!taskInputs.title || !taskInputs.assignedTo) {
      addToast('Title and Owner are required fields.', 'warning');
      return;
    }

    try {
      const res = await axios.post('/api/tasks', taskInputs);
      if (res.data?.success) {
        addToast('Task successfully scheduled', 'success');
        setTaskInputs({
          title: '',
          description: '',
          priority: 'Medium',
          dueDate: '',
          assignedTo: '',
          relatedTo: '',
          relatedModel: 'Lead'
        });
        fetchPageData();
      }
    } catch (err) {
      addToast('Failed to assign task', 'error');
    }
  };

  const handleToggleTask = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'Completed' ? 'Pending' : 'Completed';
    try {
      const res = await axios.put(`/api/tasks/${id}`, { status: nextStatus });
      if (res.data?.success) {
        addToast(`Task marked as ${nextStatus.toLowerCase()}`, 'success');
        fetchPageData();
      }
    } catch (err) {
      addToast('Failed to toggle task status', 'error');
    }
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
        return <Clock className="w-4 h-4 text-purple-500" />;
    }
  };

  const getPriorityBadge = (priority) => {
    const badges = {
      'High': 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-450 border-rose-200',
      'Medium': 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-450 border-amber-200',
      'Low': 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200',
    };
    return (
      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${badges[priority]}`}>
        {priority}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Activity Management
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Track business communications, schedule follow-ups, and coordinate employee task boards.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column Log Activity */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
          <h3 className="font-bold text-slate-900 dark:text-white text-base mb-4 flex items-center gap-1.5">
            <Plus className="w-5 h-5 text-brand-500" />
            Log Call / Interaction
          </h3>

          <form onSubmit={handleLogActivity} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-slate-500 font-semibold uppercase tracking-wider block">Log Type</label>
                <select
                  value={activityInputs.type}
                  onChange={(e) => setActivityInputs({ ...activityInputs, type: e.target.value })}
                  className="w-full border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none"
                >
                  <option value="Call">Call Log</option>
                  <option value="Meeting">Meeting Agenda</option>
                  <option value="Email">Email Communication</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 font-semibold uppercase tracking-wider block">Link Destination</label>
                <select
                  value={activityInputs.relatedModel}
                  onChange={(e) => setActivityInputs({ ...activityInputs, relatedModel: e.target.value, relatedTo: '' })}
                  className="w-full border border-slate-200 dark:border-slate-755 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none"
                >
                  <option value="Lead">Leads Directory</option>
                  <option value="Customer">Customers Directory</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-slate-500 font-semibold uppercase tracking-wider block">Subject / Heading</label>
              <input
                type="text"
                required
                value={activityInputs.subject}
                onChange={(e) => setActivityInputs({ ...activityInputs, subject: e.target.value })}
                placeholder="Discussed pricing options..."
                className="w-full border border-slate-200 dark:border-slate-760 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-850 dark:text-white focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-slate-500 font-semibold uppercase tracking-wider block">Linked Profile Contact</label>
              <select
                required
                value={activityInputs.relatedTo}
                onChange={(e) => setActivityInputs({ ...activityInputs, relatedTo: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-770 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none"
              >
                <option value="">Select Profile</option>
                {activityInputs.relatedModel === 'Lead' ? (
                  leadsList.map(l => <option key={l._id} value={l._id}>{l.name} ({l.company})</option>)
                ) : (
                  customersList.map(c => <option key={c._id} value={c._id}>{c.company}</option>)
                )}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-slate-500 font-semibold uppercase tracking-wider block">Outcome Summary</label>
              <input
                type="text"
                value={activityInputs.outcome}
                onChange={(e) => setActivityInputs({ ...activityInputs, outcome: e.target.value })}
                placeholder="Scheduled follow-up demo..."
                className="w-full border border-slate-200 dark:border-slate-780 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-850 dark:text-white focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-slate-500 font-semibold uppercase tracking-wider block">Description / Notes</label>
              <textarea
                value={activityInputs.description}
                onChange={(e) => setActivityInputs({ ...activityInputs, description: e.target.value })}
                rows="3"
                placeholder="Notes detailing specific products discussed..."
                className="w-full border border-slate-200 dark:border-slate-790 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-850 dark:text-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-xl text-xs shadow-md shadow-brand-500/20"
            >
              Post Log Entry
            </button>
          </form>
        </div>

        {/* Center Column Assign Task */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
          <h3 className="font-bold text-slate-900 dark:text-white text-base mb-4 flex items-center gap-1.5">
            <Calendar className="w-5 h-5 text-indigo-500" />
            Schedule Follow-up Task
          </h3>

          <form onSubmit={handleCreateTask} className="space-y-4 text-xs">
            <div className="space-y-1">
              <label className="text-slate-500 font-semibold uppercase tracking-wider block">Task Title</label>
              <input
                type="text"
                required
                value={taskInputs.title}
                onChange={(e) => setTaskInputs({ ...taskInputs, title: e.target.value })}
                placeholder="Call client to finalize pricing..."
                className="w-full border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-850 dark:text-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-slate-500 font-semibold uppercase tracking-wider block">Priority Level</label>
                <select
                  value={taskInputs.priority}
                  onChange={(e) => setTaskInputs({ ...taskInputs, priority: e.target.value })}
                  className="w-full border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none"
                >
                  <option value="Low">Low Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="High">High Priority</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 font-semibold uppercase tracking-wider block">Due Date</label>
                <input
                  type="date"
                  required
                  value={taskInputs.dueDate}
                  onChange={(e) => setTaskInputs({ ...taskInputs, dueDate: e.target.value })}
                  className="w-full border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-xl text-slate-850 dark:text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-slate-500 font-semibold uppercase tracking-wider block">Link Destination</label>
                <select
                  value={taskInputs.relatedModel}
                  onChange={(e) => setTaskInputs({ ...taskInputs, relatedModel: e.target.value, relatedTo: '' })}
                  className="w-full border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none"
                >
                  <option value="Lead">Leads</option>
                  <option value="Customer">Customers</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 font-semibold uppercase tracking-wider block">Link Profile Contact</label>
                <select
                  value={taskInputs.relatedTo}
                  onChange={(e) => setTaskInputs({ ...taskInputs, relatedTo: e.target.value })}
                  className="w-full border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none text-xs"
                >
                  <option value="">None</option>
                  {taskInputs.relatedModel === 'Lead' ? (
                    leadsList.map(l => <option key={l._id} value={l._id}>{l.name} ({l.company})</option>)
                  ) : (
                    customersList.map(c => <option key={c._id} value={c._id}>{c.company}</option>)
                  )}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-slate-500 font-semibold uppercase tracking-wider block">Assign Task Owner</label>
              <select
                required
                value={taskInputs.assignedTo}
                onChange={(e) => setTaskInputs({ ...taskInputs, assignedTo: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none"
              >
                <option value="">Select Employee</option>
                {usersList.map(u => (
                  <option key={u._id} value={u._id}>{u.name} ({u.role})</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-slate-500 font-semibold uppercase tracking-wider block">Task Description</label>
              <textarea
                value={taskInputs.description}
                onChange={(e) => setTaskInputs({ ...taskInputs, description: e.target.value })}
                rows="2"
                placeholder="Include specific requirements or links..."
                className="w-full border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-850 dark:text-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-semibold rounded-xl text-xs shadow-md shadow-indigo-500/20"
            >
              Log Task Schedule
            </button>
          </form>
        </div>

        {/* Right Column Tasks List */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex flex-col h-[560px]">
          <h3 className="font-bold text-slate-900 dark:text-white text-base mb-4 shrink-0 flex items-center gap-1.5">
            <CheckCircle className="w-5 h-5 text-emerald-500" />
            Workspace Tasks Agenda
          </h3>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-14 w-full" count={3} />
              </div>
            ) : tasks.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No tasks assigned to your agenda.</p>
            ) : (
              tasks.map(task => (
                <div
                  key={task._id}
                  className={`border border-slate-200 dark:border-slate-800 p-3.5 rounded-xl transition-all ${
                    task.status === 'Completed'
                      ? 'bg-slate-50/70 dark:bg-slate-900/30 opacity-60 border-slate-200/50'
                      : 'bg-white dark:bg-slate-900 hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <button
                      onClick={() => handleToggleTask(task._id, task.status)}
                      className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center transition-all ${
                        task.status === 'Completed'
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : 'border-slate-300 dark:border-slate-700 hover:border-brand-500'
                      }`}
                    >
                      {task.status === 'Completed' && <CheckCircle className="w-3.5 h-3.5 fill-white stroke-emerald-500" />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <h5 className={`text-xs font-bold text-slate-800 dark:text-slate-200 leading-snug truncate ${
                        task.status === 'Completed' ? 'line-through text-slate-400' : ''
                      }`}>
                        {task.title}
                      </h5>
                      <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{task.description}</p>
                      
                      <div className="mt-2.5 flex items-center justify-between flex-wrap gap-2">
                        {getPriorityBadge(task.priority)}
                        <div className="flex items-center gap-1 text-[9px] text-slate-400">
                          <Clock className="w-3 h-3" />
                          {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Full Activities feed history */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <h3 className="font-bold text-slate-900 dark:text-white text-base mb-6 flex items-center gap-2">
          <Play className="w-4 h-4 text-brand-500 fill-brand-500" />
          Interaction History Logs Feed
        </h3>

        <div className="space-y-6">
          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-16 w-full" count={3} />
            </div>
          ) : activities.length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center">No business logs recorded yet.</p>
          ) : (
            activities.map(activity => (
              <div key={activity._id} className="flex gap-4 relative">
                {/* Icon */}
                <div className="relative z-10 p-2 h-10 w-10 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                  {getActivityIcon(activity.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs">
                    <h5 className="font-bold text-slate-800 dark:text-white truncate">
                      {activity.subject}
                    </h5>
                    <span className="text-[10px] text-slate-400 font-medium shrink-0">
                      {new Date(activity.date).toLocaleDateString()} at {new Date(activity.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {activity.description}
                  </p>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    {activity.relatedTo && (
                      <span className="inline-flex px-2 py-0.5 rounded text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-650 font-medium">
                        Regarding: {activity.relatedTo.name} ({activity.relatedTo.company})
                      </span>
                    )}
                    {activity.outcome && (
                      <span className="inline-flex px-2 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-600 font-semibold border border-emerald-500/15">
                        Outcome: {activity.outcome}
                      </span>
                    )}
                    <span className="text-[10px] text-slate-400">
                      Logged by: <span className="font-semibold text-slate-500 dark:text-slate-350">{activity.assignedTo?.name}</span>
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

export default Activities;
