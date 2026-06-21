import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import Modal from '../components/common/Modal';
import Pagination from '../components/common/Pagination';
import Skeleton from '../components/common/Skeleton';
import { 
  Search, 
  Plus, 
  Eye, 
  Edit, 
  Trash2, 
  MessageSquare,
  Building,
  User,
  DollarSign,
  AlertCircle
} from 'lucide-react';

const LeadStatusOptions = ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won', 'Lost'];
const LeadSourceOptions = ['Website', 'Referral', 'Cold Call', 'Social Media', 'Email Campaign', 'Other'];

const Leads = () => {
  const { user, isManager } = useAuth();
  const { addToast } = useNotification();

  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterSource, setFilterSource] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1 });
  const [usersList, setUsersList] = useState([]); // to assign leads

  // Modal controls
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [newNote, setNewNote] = useState('');

  // Form inputs
  const [formInputs, setFormInputs] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    status: 'New',
    source: 'Other',
    value: '',
    assignedTo: '',
    expectedCloseDate: ''
  });

  const fetchLeads = async () => {
    try {
      setLoading(true);
      let url = `/api/leads?page=${page}&limit=10`;
      if (search) url += `&search=${search}`;
      if (filterStatus) url += `&status=${filterStatus}`;
      if (filterSource) url += `&source=${filterSource}`;

      const res = await axios.get(url);
      if (res.data?.success) {
        setLeads(res.data.data);
        setPagination(res.data.pagination);
      }
    } catch (err) {
      addToast('Failed to load leads list', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    // Managers and Admins can assign leads to different executives
    if (user && user.role !== 'Sales Executive') {
      try {
        const res = await axios.get('/api/users');
        if (res.data?.success) {
          setUsersList(res.data.data);
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [page, search, filterStatus, filterSource]);

  useEffect(() => {
    fetchUsers();
  }, [user]);

  const handleOpenAdd = () => {
    setSelectedLead(null);
    setFormInputs({
      name: '',
      email: '',
      phone: '',
      company: '',
      status: 'New',
      source: 'Other',
      value: 0,
      assignedTo: user?.role === 'Sales Executive' ? user._id : '',
      expectedCloseDate: ''
    });
    setIsAddEditOpen(true);
  };

  const handleOpenEdit = (lead) => {
    setSelectedLead(lead);
    setFormInputs({
      name: lead.name,
      email: lead.email || '',
      phone: lead.phone || '',
      company: lead.company,
      status: lead.status,
      source: lead.source,
      value: lead.value || 0,
      assignedTo: lead.assignedTo?._id || lead.assignedTo || '',
      expectedCloseDate: lead.expectedCloseDate ? lead.expectedCloseDate.substring(0, 10) : ''
    });
    setIsAddEditOpen(true);
  };

  const handleOpenDetail = (lead) => {
    setSelectedLead(lead);
    setNewNote('');
    setIsDetailOpen(true);
  };

  const handleSaveLead = async (e) => {
    e.preventDefault();
    if (!formInputs.name || !formInputs.company) {
      addToast('Name and Company are required fields.', 'warning');
      return;
    }

    try {
      if (selectedLead) {
        // Edit Mode
        const res = await axios.put(`/api/leads/${selectedLead._id}`, formInputs);
        if (res.data?.success) {
          addToast('Lead successfully updated', 'success');
          setIsAddEditOpen(false);
          fetchLeads();
        }
      } else {
        // Add Mode
        const res = await axios.post('/api/leads', formInputs);
        if (res.data?.success) {
          addToast('New lead successfully added', 'success');
          setIsAddEditOpen(false);
          fetchLeads();
        }
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Error saving lead', 'error');
    }
  };

  const handleDeleteLead = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this lead?')) return;
    try {
      const res = await axios.delete(`/api/leads/${id}`);
      if (res.data?.success) {
        addToast('Lead successfully deleted', 'success');
        fetchLeads();
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to delete lead', 'error');
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    try {
      const res = await axios.post(`/api/leads/${selectedLead._id}/notes`, { text: newNote });
      if (res.data?.success) {
        setSelectedLead(res.data.data);
        setNewNote('');
        addToast('Note added', 'success');
        fetchLeads(); // refresh main view
      }
    } catch (err) {
      addToast('Failed to save comment note', 'error');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      'New': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800',
      'Contacted': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800',
      'Qualified': 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800',
      'Proposal Sent': 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400 border-purple-200 dark:border-purple-800',
      'Negotiation': 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200 dark:border-orange-800',
      'Won': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
      'Lost': 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400 border-rose-200 dark:border-rose-800',
    };
    return (
      <span className={`inline-flex px-2.5 py-1 text-xs font-semibold rounded-full border ${badges[status] || ''}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Lead Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track potential acquisitions, qualify metrics, and logs negotiations
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-semibold text-sm rounded-xl transition-all shadow-md shadow-brand-500/20 shrink-0"
        >
          <Plus className="w-4 h-4" /> Add Lead Profile
        </button>
      </div>

      {/* Filters & search */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search leads by name, email, or company..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <select
            value={filterStatus}
            onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-200 text-sm focus:outline-none"
          >
            <option value="">All Statuses</option>
            {LeadStatusOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
          <select
            value={filterSource}
            onChange={(e) => { setFilterSource(e.target.value); setPage(1); }}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-200 text-sm focus:outline-none"
          >
            <option value="">All Sources</option>
            {LeadSourceOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
        </div>
      </div>

      {/* Main Leads Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">Name / Contact</th>
                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">Company</th>
                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">Lead Status</th>
                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">Source</th>
                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">Deal Value</th>
                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">Owner</th>
                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan="7" className="p-6">
                    <div className="space-y-3">
                      <Skeleton className="h-6 w-full" count={5} />
                    </div>
                  </td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan="7" className="p-12 text-center text-slate-400">
                    <AlertCircle className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700 mb-3" />
                    No leads found matching current parameters.
                  </td>
                </tr>
              ) : (
                leads.map(lead => (
                  <tr key={lead._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/25 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900 dark:text-white">{lead.name}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{lead.email || 'No email'}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-700 dark:text-slate-300">
                      {lead.company}
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(lead.status)}
                    </td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                      {lead.source}
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-800 dark:text-white">
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(lead.value)}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
                      {lead.assignedTo?.name || 'Unassigned'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleOpenDetail(lead)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-brand-500 hover:bg-brand-50 dark:hover:bg-brand-500/10 transition-all"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(lead)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-all"
                          title="Edit Lead"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {isManager() && (
                          <button
                            onClick={() => handleDeleteLead(lead._id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-all"
                            title="Delete Lead"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={page}
          totalPages={pagination.totalPages}
          onPageChange={(p) => setPage(p)}
        />
      </div>

      {/* detail modal */}
      <Modal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        title={`Lead Profile: ${selectedLead?.name}`}
      >
        {selectedLead && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-slate-400 block text-xs">Company</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedLead.company}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">Estimated Value</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(selectedLead.value)}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">Phone</span>
                <span className="text-slate-800 dark:text-slate-200">{selectedLead.phone || 'N/A'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">Email</span>
                <span className="text-slate-800 dark:text-slate-200">{selectedLead.email || 'N/A'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">Lead Status</span>
                <div className="mt-1">{getStatusBadge(selectedLead.status)}</div>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">Acquisition Source</span>
                <span className="text-slate-800 dark:text-slate-200 block mt-1">{selectedLead.source}</span>
              </div>
            </div>

            <hr className="border-slate-200 dark:border-slate-800" />

            {/* Note logs */}
            <div className="space-y-4">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-brand-500" />
                Comments & History Notes
              </h4>
              <div className="max-h-40 overflow-y-auto space-y-2 border border-slate-100 dark:border-slate-800 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50">
                {selectedLead.notes?.length === 0 ? (
                  <p className="text-xs text-slate-400 py-3 text-center">No notes written for this lead.</p>
                ) : (
                  selectedLead.notes?.map((n, i) => (
                    <div key={i} className="text-xs bg-white dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700">
                      <p className="text-slate-700 dark:text-slate-300 leading-snug">{n.text}</p>
                      <span className="text-[10px] text-slate-400 block mt-1.5 font-medium">
                        By {n.author} on {new Date(n.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))
                )}
              </div>

              {/* Add Note Form */}
              <form onSubmit={handleAddNote} className="flex gap-2">
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Type a negotiation note or log call outcome..."
                  className="flex-1 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-200 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-xs font-semibold shrink-0"
                >
                  Post Note
                </button>
              </form>
            </div>
          </div>
        )}
      </Modal>

      {/* Add / Edit Form Modal */}
      <Modal
        isOpen={isAddEditOpen}
        onClose={() => setIsAddEditOpen(false)}
        title={selectedLead ? 'Edit Lead Profile' : 'Add New Lead Profile'}
      >
        <form onSubmit={handleSaveLead} className="space-y-4 text-sm">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Contact Name</label>
              <input
                type="text"
                required
                value={formInputs.name}
                onChange={(e) => setFormInputs({ ...formInputs, name: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Company Name</label>
              <input
                type="text"
                required
                value={formInputs.company}
                onChange={(e) => setFormInputs({ ...formInputs, company: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Email Address</label>
              <input
                type="email"
                value={formInputs.email}
                onChange={(e) => setFormInputs({ ...formInputs, email: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Phone Number</label>
              <input
                type="text"
                value={formInputs.phone}
                onChange={(e) => setFormInputs({ ...formInputs, phone: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Estimated Deal Value ($)</label>
              <input
                type="number"
                value={formInputs.value}
                onChange={(e) => setFormInputs({ ...formInputs, value: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Expected Close Date</label>
              <input
                type="date"
                value={formInputs.expectedCloseDate}
                onChange={(e) => setFormInputs({ ...formInputs, expectedCloseDate: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Lead Status</label>
              <select
                value={formInputs.status}
                onChange={(e) => setFormInputs({ ...formInputs, status: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none"
              >
                {LeadStatusOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Acquisition Source</label>
              <select
                value={formInputs.source}
                onChange={(e) => setFormInputs({ ...formInputs, source: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none"
              >
                {LeadSourceOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
            </div>
          </div>

          {/* Assigned User Field */}
          {user?.role !== 'Sales Executive' && (
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Assigned CRM Owner</label>
              <select
                value={formInputs.assignedTo}
                onChange={(e) => setFormInputs({ ...formInputs, assignedTo: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none"
              >
                <option value="">Select Owner</option>
                {usersList.map(u => (
                  <option key={u._id} value={u._id}>{u.name} ({u.role})</option>
                ))}
              </select>
            </div>
          )}

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsAddEditOpen(false)}
              className="px-4 py-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold rounded-xl text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-xl text-xs shadow-md shadow-brand-500/25"
            >
              Save Lead Profile
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Leads;
