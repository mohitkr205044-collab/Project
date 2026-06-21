import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import Skeleton from '../components/common/Skeleton';
import Modal from '../components/common/Modal';
import {
  DollarSign,
  TrendingUp,
  Award,
  Calendar,
  Layers,
  Sparkles,
  Plus,
  RefreshCw
} from 'lucide-react';

const STAGES = ['Qualification', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'];
const PROBABILITY_MAP = {
  'Qualification': 20,
  'Proposal': 50,
  'Negotiation': 80,
  'Closed Won': 100,
  'Closed Lost': 0
};

const SalesPipeline = () => {
  const { user } = useAuth();
  const { addToast } = useNotification();

  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  
  // Edit/Add modal controls
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [leadsList, setLeadsList] = useState([]);
  const [customersList, setCustomersList] = useState([]);

  const [formInputs, setFormInputs] = useState({
    name: '',
    value: '',
    stage: 'Qualification',
    closingProbability: 20,
    expectedCloseDate: '',
    leadId: '',
    customerId: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [dealsRes, statsRes, leadsRes, custRes] = await Promise.all([
        axios.get('/api/deals'),
        axios.get('/api/deals/pipeline-stats'),
        axios.get('/api/leads?limit=100'),
        axios.get('/api/customers?limit=100')
      ]);

      if (dealsRes.data?.success) setDeals(dealsRes.data.data);
      if (statsRes.data?.success) setStats(statsRes.data.data);
      if (leadsRes.data?.success) setLeadsList(leadsRes.data.data);
      if (custRes.data?.success) setCustomersList(custRes.data.data);
    } catch (err) {
      addToast('Failed to load sales pipeline deals', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // HTML5 Drag & Drop handlers
  const handleDragStart = (e, dealId) => {
    e.dataTransfer.setData('text/plain', dealId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDrop = async (e, targetStage) => {
    e.preventDefault();
    const dealId = e.dataTransfer.getData('text/plain');
    if (!dealId) return;

    // Optimistic UI updates
    const updatedDeals = deals.map(deal => {
      if (deal._id === dealId) {
        return {
          ...deal,
          stage: targetStage,
          closingProbability: PROBABILITY_MAP[targetStage]
        };
      }
      return deal;
    });
    setDeals(updatedDeals);

    try {
      const res = await axios.put(`/api/deals/${dealId}`, {
        stage: targetStage,
        closingProbability: PROBABILITY_MAP[targetStage],
        status: targetStage === 'Closed Won' ? 'Won' : targetStage === 'Closed Lost' ? 'Lost' : 'Pipeline'
      });

      if (res.data?.success) {
        addToast(`Deal moved to ${targetStage}`, 'success');
        // Fetch stats to recalculate forecast aggregates
        const statsRes = await axios.get('/api/deals/pipeline-stats');
        if (statsRes.data?.success) setStats(statsRes.data.data);
      }
    } catch (err) {
      addToast('Failed to update deal stage on database', 'error');
      fetchData(); // rollback UI on error
    }
  };

  const handleOpenAdd = () => {
    setSelectedDeal(null);
    setFormInputs({
      name: '',
      value: 5000,
      stage: 'Qualification',
      closingProbability: 20,
      expectedCloseDate: '',
      leadId: '',
      customerId: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (deal) => {
    setSelectedDeal(deal);
    setFormInputs({
      name: deal.name,
      value: deal.value,
      stage: deal.stage,
      closingProbability: deal.closingProbability,
      expectedCloseDate: deal.expectedCloseDate ? deal.expectedCloseDate.substring(0, 10) : '',
      leadId: deal.leadId?._id || deal.leadId || '',
      customerId: deal.customerId?._id || deal.customerId || ''
    });
    setIsModalOpen(true);
  };

  const handleSaveDeal = async (e) => {
    e.preventDefault();
    if (!formInputs.name || !formInputs.value) {
      addToast('Deal name and value are required', 'warning');
      return;
    }

    try {
      const payload = {
        ...formInputs,
        status: formInputs.stage === 'Closed Won' ? 'Won' : formInputs.stage === 'Closed Lost' ? 'Lost' : 'Pipeline'
      };

      if (selectedDeal) {
        const res = await axios.put(`/api/deals/${selectedDeal._id}`, payload);
        if (res.data?.success) {
          addToast('Deal details saved', 'success');
          setIsModalOpen(false);
          fetchData();
        }
      } else {
        const res = await axios.post('/api/deals', payload);
        if (res.data?.success) {
          addToast('New pipeline deal created', 'success');
          setIsModalOpen(false);
          fetchData();
        }
      }
    } catch (err) {
      addToast('Error saving deal', 'error');
    }
  };

  // Automatically update probability slider default when stage switches
  const handleStageChange = (e) => {
    const stage = e.target.value;
    setFormInputs(prev => ({
      ...prev,
      stage,
      closingProbability: PROBABILITY_MAP[stage] !== undefined ? PROBABILITY_MAP[stage] : prev.closingProbability
    }));
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
  };

  if (loading && deals.length === 0) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-24 w-full" count={3} />
        </div>
        <div className="flex gap-4 overflow-x-auto py-2">
          <Skeleton className="h-[450px] w-64 shrink-0 rounded-2xl" count={5} />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 h-full flex flex-col">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Sales Pipeline Kanban
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Drag and drop deals across stages to update status, track closures, and view weighted forecasts.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchData}
            className="p-2.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-slate-500 transition-all shrink-0"
            title="Refresh Pipeline"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={handleOpenAdd}
            className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm rounded-xl transition-all shadow-md shadow-brand-500/20 shrink-0"
          >
            <Plus className="w-4 h-4" /> Add Deal
          </button>
        </div>
      </div>

      {/* Aggregate Pipeline Metrics Forecasts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-brand-500/10 text-brand-500 rounded-xl shrink-0">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">Gross Pipeline Value</span>
            <span className="text-xl font-bold text-slate-900 dark:text-white">{formatCurrency(stats?.totalValue || 0)}</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-xl shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">Weighted Forecast</span>
            <span className="text-xl font-bold text-slate-900 dark:text-white">{formatCurrency(stats?.forecastedValue || 0)}</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">Closing Probability Factor</span>
            <span className="text-xl font-bold text-slate-900 dark:text-white">
              {stats?.totalValue > 0 ? ((stats.forecastedValue / stats.totalValue) * 100).toFixed(0) : 0}% Avg
            </span>
          </div>
        </div>
      </div>

      {/* Kanban Scrollable Layout columns container */}
      <div className="flex-1 flex gap-5 overflow-x-auto pb-4 pt-2 select-none min-h-[480px]">
        {STAGES.map(stage => {
          const stageDeals = deals.filter(deal => deal.stage === stage);
          const stageSum = stageDeals.reduce((sum, d) => sum + (d.value || 0), 0);

          return (
            <div
              key={stage}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(e, stage)}
              className="w-72 bg-slate-100/70 dark:bg-slate-900/40 rounded-2xl p-4 flex flex-col shrink-0 border border-slate-200/50 dark:border-slate-800/40"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between mb-4 shrink-0">
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm tracking-tight">{stage}</h4>
                  <span className="text-[11px] text-slate-400 block mt-0.5">{stageDeals.length} deals • {formatCurrency(stageSum)}</span>
                </div>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-slate-200/60 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-full">
                  {PROBABILITY_MAP[stage]}%
                </span>
              </div>

              {/* Cards Container */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {stageDeals.length === 0 ? (
                  <div className="h-28 border border-dashed border-slate-350 dark:border-slate-850 rounded-xl flex items-center justify-center text-xs text-slate-400 text-center px-4">
                    Drag deals here
                  </div>
                ) : (
                  stageDeals.map(deal => (
                    <div
                      key={deal._id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, deal._id)}
                      onClick={() => handleOpenEdit(deal)}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-sm hover:shadow-md cursor-grab active:cursor-grabbing hover:border-brand-500/50 transition-all duration-150 relative group"
                    >
                      <h5 className="font-bold text-xs text-slate-800 dark:text-slate-200 leading-snug group-hover:text-brand-500 transition-colors">
                        {deal.name}
                      </h5>
                      <span className="text-[10px] text-slate-400 block mt-1 font-semibold">
                        {deal.leadId?.company || deal.customerId?.company || 'Direct Organization'}
                      </span>
                      
                      <div className="mt-3.5 flex items-center justify-between">
                        <span className="font-extrabold text-slate-900 dark:text-white text-xs">
                          {formatCurrency(deal.value)}
                        </span>
                        
                        <div className="flex items-center gap-1.5 text-[9px] text-slate-400">
                          <Calendar className="w-3.5 h-3.5" />
                          {deal.expectedCloseDate ? new Date(deal.expectedCloseDate).toLocaleDateString(undefined, {month: 'short', day: 'numeric'}) : 'N/A'}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Deal Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedDeal ? 'Edit Deal Parameters' : 'Log New Sales Pipeline Deal'}
      >
        <form onSubmit={handleSaveDeal} className="space-y-4 text-sm">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-500">Deal Process Name</label>
            <input
              type="text"
              required
              value={formInputs.name}
              onChange={(e) => setFormInputs({ ...formInputs, name: e.target.value })}
              className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Deal Value ($)</label>
              <input
                type="number"
                required
                value={formInputs.value}
                onChange={(e) => setFormInputs({ ...formInputs, value: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Expected Close Date</label>
              <input
                type="date"
                value={formInputs.expectedCloseDate}
                onChange={(e) => setFormInputs({ ...formInputs, expectedCloseDate: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Pipeline Stage</label>
              <select
                value={formInputs.stage}
                onChange={handleStageChange}
                className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none"
              >
                {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-500">Closing Probability</label>
                <span className="text-xs font-bold text-brand-500">{formInputs.closingProbability}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={formInputs.closingProbability}
                onChange={(e) => setFormInputs({ ...formInputs, closingProbability: Number(e.target.value) })}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer mt-3"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Link to Lead (Optional)</label>
              <select
                value={formInputs.leadId}
                onChange={(e) => setFormInputs({ ...formInputs, leadId: e.target.value, customerId: '' })}
                className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none text-xs"
              >
                <option value="">None</option>
                {leadsList.map(l => (
                  <option key={l._id} value={l._id}>{l.name} ({l.company})</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Link to Customer (Optional)</label>
              <select
                value={formInputs.customerId}
                onChange={(e) => setFormInputs({ ...formInputs, customerId: e.target.value, leadId: '' })}
                className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none text-xs"
              >
                <option value="">None</option>
                {customersList.map(c => (
                  <option key={c._id} value={c._id}>{c.company}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold rounded-xl text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-xl text-xs shadow-md shadow-brand-500/25"
            >
              Save Deal Parameters
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default SalesPipeline;
