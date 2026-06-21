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
  Phone,
  Mail,
  Building,
  Calendar,
  MessageSquare,
  DollarSign,
  AlertCircle,
  Tag,
  Clock,
  History
} from 'lucide-react';

const IndustryOptions = ['Technology', 'Healthcare', 'Finance', 'Manufacturing', 'Retail', 'Education', 'Other'];

const Customers = () => {
  const { user, isManager } = useAuth();
  const { addToast } = useNotification();

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterIndustry, setFilterIndustry] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1 });
  const [usersList, setUsersList] = useState([]);

  // Modal control
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerTimeline, setCustomerTimeline] = useState([]);

  // Input states
  const [newNote, setNewNote] = useState('');
  const [newPurchase, setNewPurchase] = useState({ item: '', amount: '' });
  const [formInputs, setFormInputs] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    industry: 'Technology',
    address: '',
    assignedTo: ''
  });

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      let url = `/api/customers?page=${page}&limit=10`;
      if (search) url += `&search=${search}`;
      if (filterIndustry) url += `&industry=${filterIndustry}`;

      const res = await axios.get(url);
      if (res.data?.success) {
        setCustomers(res.data.data);
        setPagination(res.data.pagination);
      }
    } catch (err) {
      addToast('Failed to load customers list', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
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
    fetchCustomers();
  }, [page, search, filterIndustry]);

  useEffect(() => {
    fetchUsers();
  }, [user]);

  const handleOpenAdd = () => {
    setSelectedCustomer(null);
    setFormInputs({
      name: '',
      email: '',
      phone: '',
      company: '',
      industry: 'Technology',
      address: '',
      assignedTo: user?.role === 'Sales Executive' ? user._id : ''
    });
    setIsAddEditOpen(true);
  };

  const handleOpenEdit = (customer) => {
    setSelectedCustomer(customer);
    setFormInputs({
      name: customer.name,
      email: customer.email,
      phone: customer.phone || '',
      company: customer.company,
      industry: customer.industry,
      address: customer.address || '',
      assignedTo: customer.assignedTo?._id || customer.assignedTo || ''
    });
    setIsAddEditOpen(true);
  };

  const handleOpenDetail = async (customer) => {
    try {
      setSelectedCustomer(customer);
      setNewNote('');
      setNewPurchase({ item: '', amount: '' });
      setIsDetailOpen(true);

      // Fetch customer timeline activities
      const res = await axios.get(`/api/customers/${customer._id}`);
      if (res.data?.success) {
        setSelectedCustomer(res.data.data);
        setCustomerTimeline(res.data.activities || []);
      }
    } catch (err) {
      addToast('Failed to load customer profile details', 'error');
    }
  };

  const handleSaveCustomer = async (e) => {
    e.preventDefault();
    if (!formInputs.name || !formInputs.email || !formInputs.company) {
      addToast('Name, Email, and Company are required.', 'warning');
      return;
    }

    try {
      if (selectedCustomer) {
        const res = await axios.put(`/api/customers/${selectedCustomer._id}`, formInputs);
        if (res.data?.success) {
          addToast('Customer updated successfully', 'success');
          setIsAddEditOpen(false);
          fetchCustomers();
        }
      } else {
        const res = await axios.post('/api/customers', formInputs);
        if (res.data?.success) {
          addToast('Customer account created', 'success');
          setIsAddEditOpen(false);
          fetchCustomers();
        }
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Error saving customer', 'error');
    }
  };

  const handleDeleteCustomer = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this customer profile?')) return;
    try {
      const res = await axios.delete(`/api/customers/${id}`);
      if (res.data?.success) {
        addToast('Customer profile deleted', 'success');
        fetchCustomers();
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to delete customer', 'error');
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    try {
      const res = await axios.post(`/api/customers/${selectedCustomer._id}/notes`, { text: newNote });
      if (res.data?.success) {
        setSelectedCustomer(res.data.data);
        setNewNote('');
        addToast('Profile comment added', 'success');
        fetchCustomers();
      }
    } catch (err) {
      addToast('Failed to save comment note', 'error');
    }
  };

  const handleLogPurchase = async (e) => {
    e.preventDefault();
    if (!newPurchase.item || !newPurchase.amount) {
      addToast('Please enter item name and sale value.', 'warning');
      return;
    }

    try {
      const res = await axios.post(`/api/customers/${selectedCustomer._id}/purchases`, newPurchase);
      if (res.data?.success) {
        setSelectedCustomer(res.data.data);
        setNewPurchase({ item: '', amount: '' });
        addToast('Sale transaction logged', 'success');
        fetchCustomers();
      }
    } catch (err) {
      addToast('Failed to log transaction purchase', 'error');
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'Call':
        return <Phone className="w-3.5 h-3.5 text-emerald-500" />;
      case 'Email':
        return <Mail className="w-3.5 h-3.5 text-blue-500" />;
      case 'Meeting':
        return <Calendar className="w-3.5 h-3.5 text-amber-500" />;
      default:
        return <Clock className="w-3.5 h-3.5 text-slate-500" />;
    }
  };

  const calculateTotalLTV = (customer) => {
    if (!customer?.purchaseHistory) return 0;
    return customer.purchaseHistory.reduce((sum, p) => sum + (p.amount || 0), 0);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Customer Directory
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage won accounts, log billing transactions, and review communication timeline streams
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-semibold text-sm rounded-xl transition-all shadow-md shadow-brand-500/20 shrink-0"
        >
          <Plus className="w-4 h-4" /> Add Customer Account
        </button>
      </div>

      {/* Filter and Search */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search accounts by contact, company, industry..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all text-sm"
          />
        </div>
        <div>
          <select
            value={filterIndustry}
            onChange={(e) => { setFilterIndustry(e.target.value); setPage(1); }}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-200 text-sm focus:outline-none"
          >
            <option value="">All Industries</option>
            {IndustryOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
        </div>
      </div>

      {/* Customer list */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">Customer Name</th>
                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">Company</th>
                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">Industry</th>
                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">LTV Revenue</th>
                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">Owner</th>
                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan="6" className="p-6">
                    <div className="space-y-3">
                      <Skeleton className="h-6 w-full" count={5} />
                    </div>
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-12 text-center text-slate-400">
                    <AlertCircle className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700 mb-3" />
                    No customer accounts found.
                  </td>
                </tr>
              ) : (
                customers.map(customer => (
                  <tr key={customer._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/25 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900 dark:text-white">{customer.name}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{customer.email}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-700 dark:text-slate-300">
                      {customer.company}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {customer.industry}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                      {formatCurrency(calculateTotalLTV(customer))}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
                      {customer.assignedTo?.name || 'Unassigned'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleOpenDetail(customer)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-brand-500 hover:bg-brand-50 dark:hover:bg-brand-500/10 transition-all"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(customer)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-all"
                          title="Edit Customer"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {isManager() && (
                          <button
                            onClick={() => handleDeleteCustomer(customer._id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-all"
                            title="Delete Customer"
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

      {/* Customer Detail Profile Modal */}
      <Modal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        title={`Customer Account: ${selectedCustomer?.company}`}
      >
        {selectedCustomer && (
          <div className="space-y-6 max-h-[80vh] overflow-y-auto pr-1">
            {/* Header info */}
            <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
              <div className="w-12 h-12 rounded-xl bg-brand-500 text-white flex items-center justify-center font-bold text-xl shrink-0">
                {selectedCustomer.company.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <h4 className="font-bold text-slate-900 dark:text-white truncate">{selectedCustomer.company}</h4>
                <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5" /> Industry: {selectedCustomer.industry}
                </p>
              </div>
            </div>

            {/* Profile split */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Contact Information & address */}
              <div className="space-y-4">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Account Information</h4>
                <div className="space-y-3.5 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>Primary Contact: <span className="font-semibold text-slate-800 dark:text-white">{selectedCustomer.name}</span></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{selectedCustomer.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{selectedCustomer.phone || 'No phone'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Building className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>Address: {selectedCustomer.address || 'No address logged'}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-slate-400">Account Owner:</span>{' '}
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {selectedCustomer.assignedTo?.name || 'Unassigned'}
                    </span>
                  </div>
                  <div className="p-3 bg-brand-500/5 dark:bg-brand-500/10 border border-brand-500/15 rounded-xl flex items-center justify-between">
                    <span className="font-bold text-slate-700 dark:text-slate-300">LTV Valuation:</span>
                    <span className="font-extrabold text-brand-500 dark:text-brand-400 text-sm">
                      {formatCurrency(calculateTotalLTV(selectedCustomer))}
                    </span>
                  </div>
                </div>
              </div>

              {/* Transactions purchase history logs */}
              <div className="space-y-4">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <History className="w-4 h-4 text-emerald-500" />
                  Purchase Ledger
                </h4>
                
                {/* Log Sale form */}
                <form onSubmit={handleLogPurchase} className="flex gap-2 p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                  <input
                    type="text"
                    value={newPurchase.item}
                    onChange={(e) => setNewPurchase({ ...newPurchase, item: e.target.value })}
                    placeholder="Product..."
                    className="flex-1 min-w-0 px-2 py-1.5 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-white"
                  />
                  <input
                    type="number"
                    value={newPurchase.amount}
                    onChange={(e) => setNewPurchase({ ...newPurchase, amount: e.target.value })}
                    placeholder="$ amount"
                    className="w-20 px-2 py-1.5 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-white"
                  />
                  <button
                    type="submit"
                    className="px-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-semibold shrink-0"
                  >
                    Log Sale
                  </button>
                </form>

                {/* Log lists */}
                <div className="max-h-36 overflow-y-auto space-y-1.5 border border-slate-100 dark:border-slate-800 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/50">
                  {selectedCustomer.purchaseHistory?.length === 0 ? (
                    <p className="text-[11px] text-slate-400 text-center py-4">No purchases recorded yet.</p>
                  ) : (
                    selectedCustomer.purchaseHistory?.slice().reverse().map((p, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-75 text-xs">
                        <span className="font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[120px]">{p.item}</span>
                        <div className="text-right">
                          <span className="font-bold text-slate-800 dark:text-white block">{formatCurrency(p.amount)}</span>
                          <span className="text-[9px] text-slate-400 block">{new Date(p.date).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <hr className="border-slate-200 dark:border-slate-800" />

            {/* Note logs & Timeline */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Profile Notes comments */}
              <div className="space-y-3">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <MessageSquare className="w-4 h-4 text-brand-500" />
                  Notes & Commentary
                </h4>
                <div className="max-h-40 overflow-y-auto space-y-2 border border-slate-100 dark:border-slate-800 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/50">
                  {selectedCustomer.notes?.length === 0 ? (
                    <p className="text-[11px] text-slate-400 text-center py-4">No profile notes added.</p>
                  ) : (
                    selectedCustomer.notes?.map((n, i) => (
                      <div key={i} className="text-xs bg-white dark:bg-slate-800 p-2.5 border border-slate-200 dark:border-slate-700 rounded-lg">
                        <p className="text-slate-700 dark:text-slate-300 leading-snug">{n.text}</p>
                        <span className="text-[9px] text-slate-400 block mt-1">
                          By {n.author} on {new Date(n.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))
                  )}
                </div>
                <form onSubmit={handleAddNote} className="flex gap-2">
                  <input
                    type="text"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Type account update note..."
                    className="flex-1 px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-750 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-3 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-xs font-semibold"
                  >
                    Post
                  </button>
                </form>
              </div>

              {/* Timeline activities */}
              <div className="space-y-3">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Clock className="w-4 h-4 text-indigo-500" />
                  Activity History
                </h4>
                <div className="max-h-48 overflow-y-auto space-y-3 p-2.5 border border-slate-100 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/50">
                  {customerTimeline.length === 0 ? (
                    <p className="text-[11px] text-slate-400 text-center py-4">No recent interaction events logged.</p>
                  ) : (
                    customerTimeline.map(activity => (
                      <div key={activity._id} className="flex gap-2 text-xs">
                        <div className="p-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 h-6 w-6">
                          {getActivityIcon(activity.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-slate-800 dark:text-white truncate">{activity.subject}</div>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">{activity.description}</p>
                          <span className="text-[9px] text-slate-400 block mt-0.5">
                            {new Date(activity.date).toLocaleDateString()} by {activity.assignedTo?.name}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Add / Edit customer modal */}
      <Modal
        isOpen={isAddEditOpen}
        onClose={() => setIsAddEditOpen(false)}
        title={selectedCustomer ? 'Edit Customer Account' : 'Add Customer Account'}
      >
        <form onSubmit={handleSaveCustomer} className="space-y-4 text-sm">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1 col-span-2">
              <label className="text-xs font-semibold text-slate-500">Company Name</label>
              <input
                type="text"
                required
                value={formInputs.company}
                onChange={(e) => setFormInputs({ ...formInputs, company: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Contact Name</label>
              <input
                type="text"
                required
                value={formInputs.name}
                onChange={(e) => setFormInputs({ ...formInputs, name: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Email Address</label>
              <input
                type="email"
                required
                value={formInputs.email}
                onChange={(e) => setFormInputs({ ...formInputs, email: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Phone Number</label>
              <input
                type="text"
                value={formInputs.phone}
                onChange={(e) => setFormInputs({ ...formInputs, phone: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Industry Vertical</label>
              <select
                value={formInputs.industry}
                onChange={(e) => setFormInputs({ ...formInputs, industry: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none"
              >
                {IndustryOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
            </div>
            <div className="space-y-1 col-span-2">
              <label className="text-xs font-semibold text-slate-500">Company Address</label>
              <input
                type="text"
                value={formInputs.address}
                onChange={(e) => setFormInputs({ ...formInputs, address: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none"
              />
            </div>
          </div>

          {/* Assigned Owner Select */}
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
              Save Customer Account
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Customers;
