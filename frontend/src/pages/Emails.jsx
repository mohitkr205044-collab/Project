import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import Skeleton from '../components/common/Skeleton';
import {
  Mail,
  FileText,
  Clock,
  Sparkles,
  Send,
  Eye,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  Plus
} from 'lucide-react';

const PRESET_TEMPLATES = [
  {
    id: 'temp_1',
    name: 'Introductory Services Pitch',
    subject: 'Unlock Advanced Growth with ApexCRM Systems',
    body: 'Hi {{Name}},\n\nThanks for connecting. I wanted to share a brief presentation detailing how our enterprise solutions help {{Company}} scale sales pipelines. Let me know when you have 10 minutes for a quick discovery call.\n\nBest,\n{{AgentName}}'
  },
  {
    id: 'temp_2',
    name: 'Meeting Demo Follow-up',
    subject: 'ApexCRM Demo Follow-up & Next Steps',
    body: 'Hi {{Name}},\n\nIt was great speaking with you and the {{Company}} team today. As requested, here is a recording of the demo and our architectural spec docs. Looking forward to reviewing the custom proposal with you next Tuesday.\n\nBest,\n{{AgentName}}'
  },
  {
    id: 'temp_3',
    name: 'Pricing Proposal Proposal',
    subject: 'Custom Licensing Proposal for {{Company}}',
    body: 'Hi {{Name}},\n\nI have attached our custom quote options detailing the discount tier licenses we discussed. Please let me know if these terms align with your budget timelines.\n\nBest,\n{{AgentName}}'
  }
];

const SIMULATED_EMAIL_LOGS = [
  { id: 'log_1', recipient: 'johndoe@acmecorp.com', company: 'Acme Corp', template: 'Introductory Pitch', subject: 'Unlock Advanced Growth with ApexCRM Systems', date: '2026-06-18T10:00:00Z', status: 'Opened' },
  { id: 'log_2', recipient: 'dsmith@globex.com', company: 'Globex Inc', template: 'Demo Follow-up', subject: 'ApexCRM Demo Follow-up & Next Steps', date: '2026-06-19T14:30:00Z', status: 'Replied' },
  { id: 'log_3', recipient: 'emily@hooli.xyz', company: 'Hooli XYZ', template: 'Pricing Proposal', subject: 'Custom Licensing Proposal for Hooli XYZ', date: '2026-06-20T09:15:00Z', status: 'Delivered' }
];

const Emails = () => {
  const { user } = useAuth();
  const { addToast } = useNotification();

  const [templates, setTemplates] = useState(PRESET_TEMPLATES);
  const [emailLogs, setEmailLogs] = useState(SIMULATED_EMAIL_LOGS);
  const [leadsList, setLeadsList] = useState([]);
  const [loading, setLoading] = useState(true);

  // New template editor state
  const [selectedTemplate, setSelectedTemplate] = useState(PRESET_TEMPLATES[0]);
  const [templateInputs, setTemplateInputs] = useState({ name: '', subject: '', body: '' });
  const [isEditingTemplate, setIsEditingTemplate] = useState(false);

  // Automated follow-up state
  const [followUpRules, setFollowUpRules] = useState([
    { id: 'rule_1', trigger: 'Lead status: New', template: 'Introductory Services Pitch', delay: '1 Day', isActive: true },
    { id: 'rule_2', trigger: 'Lead status: Qualified', template: 'Meeting Demo Follow-up', delay: '2 Hours', isActive: false }
  ]);
  const [newRule, setNewRule] = useState({ trigger: 'Lead status: New', template: 'Introductory Services Pitch', delay: '1 Day' });

  // Direct email send state
  const [directMailInputs, setDirectMailInputs] = useState({
    leadId: '',
    templateId: 'temp_1',
    customSubject: '',
    customBody: ''
  });

  useEffect(() => {
    const fetchLeads = async () => {
      try {
        setLoading(true);
        const res = await axios.get('/api/leads?limit=100');
        if (res.data?.success) {
          setLeadsList(res.data.data);
        }
      } catch (err) {
        addToast('Failed to load contacts list', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchLeads();
  }, []);

  // Update direct email text boxes when template selection changes
  useEffect(() => {
    const temp = templates.find(t => t.id === directMailInputs.templateId);
    const lead = leadsList.find(l => l._id === directMailInputs.leadId);
    
    if (temp) {
      let subject = temp.subject.replace('{{Company}}', lead?.company || 'your Company');
      let body = temp.body
        .replace('{{Name}}', lead?.name || 'there')
        .replace('{{Company}}', lead?.company || 'your Company')
        .replace('{{AgentName}}', user?.name || 'CRM Team');

      setDirectMailInputs(prev => ({
        ...prev,
        customSubject: subject,
        customBody: body
      }));
    }
  }, [directMailInputs.templateId, directMailInputs.leadId, templates, leadsList, user]);

  const handleOpenEditTemplate = (temp) => {
    setSelectedTemplate(temp);
    setTemplateInputs({ name: temp.name, subject: temp.subject, body: temp.body });
    setIsEditingTemplate(true);
  };

  const handleSaveTemplate = (e) => {
    e.preventDefault();
    if (!templateInputs.name || !templateInputs.subject || !templateInputs.body) {
      addToast('Please fill out all template fields', 'warning');
      return;
    }

    const updated = templates.map(t => {
      if (t.id === selectedTemplate.id) {
        return { ...t, name: templateInputs.name, subject: templateInputs.subject, body: templateInputs.body };
      }
      return t;
    });

    setTemplates(updated);
    setIsEditingTemplate(false);
    addToast('Email template successfully updated', 'success');
  };

  const handleSendEmail = (e) => {
    e.preventDefault();
    if (!directMailInputs.leadId) {
      addToast('Please select a contact to email', 'warning');
      return;
    }

    const lead = leadsList.find(l => l._id === directMailInputs.leadId);
    const temp = templates.find(t => t.id === directMailInputs.templateId);

    const newLog = {
      id: Date.now().toString(),
      recipient: lead.email || `${lead.name.replace(/\s+/g, '').toLowerCase()}@company.com`,
      company: lead.company,
      template: temp?.name || 'Custom Email',
      subject: directMailInputs.customSubject,
      date: new Date().toISOString(),
      status: 'Delivered'
    };

    setEmailLogs([newLog, ...emailLogs]);
    addToast(`Email successfully sent to ${lead.name}`, 'success');
    
    // Log Activity in backend (simulated call)
    axios.post('/api/activities', {
      type: 'Email',
      subject: `Sent Email: ${directMailInputs.customSubject}`,
      description: directMailInputs.customBody.substring(0, 150) + '...',
      outcome: 'Delivered successfully',
      relatedTo: lead._id,
      relatedModel: 'Lead'
    }).catch(err => console.error(err));

    setDirectMailInputs(prev => ({ ...prev, leadId: '' }));
  };

  const handleCreateRule = (e) => {
    e.preventDefault();
    const rule = {
      id: Date.now().toString(),
      trigger: newRule.trigger,
      template: newRule.template,
      delay: newRule.delay,
      isActive: true
    };
    setFollowUpRules([...followUpRules, rule]);
    addToast('Follow-up scheduler rule saved', 'success');
  };

  const toggleRule = (id) => {
    setFollowUpRules(prev => prev.map(r => r.id === id ? { ...r, isActive: !r.isActive } : r));
    addToast('Rule state updated', 'info');
  };

  const getStatusBadge = (status) => {
    const badges = {
      'Delivered': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      'Opened': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400',
      'Replied': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400'
    };
    return (
      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${badges[status]}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white font-sans">
          Automated Email Workspace
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Design email templates, schedule automated auto-replies, and monitor outgoing communication histories.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column Templates and Rule configs */}
        <div className="space-y-6">
          {/* Rules panel */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
            <h3 className="font-bold text-slate-900 dark:text-white text-base mb-4 flex items-center gap-1.5">
              <Sparkles className="w-5 h-5 text-brand-500" />
              Follow-up Rules
            </h3>
            
            <form onSubmit={handleCreateRule} className="space-y-3 text-xs mb-4 p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
              <div>
                <label className="text-slate-500 block mb-1">Trigger Event</label>
                <select
                  value={newRule.trigger}
                  onChange={(e) => setNewRule({ ...newRule, trigger: e.target.value })}
                  className="w-full border border-slate-200 bg-white dark:bg-slate-800 p-1.5 rounded-lg text-slate-700 dark:text-white"
                >
                  <option value="Lead status: New">Lead status: New</option>
                  <option value="Lead status: Contacted">Lead status: Contacted</option>
                  <option value="Lead status: Qualified">Lead status: Qualified</option>
                  <option value="Deal status: Won">Deal status: Won</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-500 block mb-1">Send Template</label>
                  <select
                    value={newRule.template}
                    onChange={(e) => setNewRule({ ...newRule, template: e.target.value })}
                    className="w-full border border-slate-200 bg-white dark:bg-slate-800 p-1.5 rounded-lg text-slate-700 dark:text-white"
                  >
                    {templates.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-slate-500 block mb-1">Send Delay</label>
                  <select
                    value={newRule.delay}
                    onChange={(e) => setNewRule({ ...newRule, delay: e.target.value })}
                    className="w-full border border-slate-200 bg-white dark:bg-slate-800 p-1.5 rounded-lg text-slate-700 dark:text-white"
                  >
                    <option value="Immediate">Immediate</option>
                    <option value="2 Hours">2 Hours</option>
                    <option value="1 Day">1 Day</option>
                    <option value="3 Days">3 Days</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-lg text-[10px]"
              >
                Create Scheduler Rule
              </button>
            </form>

            <div className="space-y-2.5 max-h-40 overflow-y-auto">
              {followUpRules.map(r => (
                <div key={r.id} className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs">
                  <div>
                    <span className="font-bold text-slate-700 dark:text-slate-200 block">{r.trigger}</span>
                    <span className="text-[10px] text-slate-400">{r.template} • Delay: {r.delay}</span>
                  </div>
                  <button
                    onClick={() => toggleRule(r.id)}
                    className={`px-2.5 py-1 text-[9px] font-bold rounded-lg transition-all ${
                      r.isActive
                        ? 'bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20'
                        : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                    }`}
                  >
                    {r.isActive ? 'Active' : 'Disabled'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Center Column Send Direct Email */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
          <h3 className="font-bold text-slate-900 dark:text-white text-base mb-4 flex items-center gap-1.5">
            <Send className="w-5 h-5 text-indigo-500" />
            Send Direct Pitch
          </h3>

          <form onSubmit={handleSendEmail} className="space-y-4 text-xs">
            <div className="space-y-1">
              <label className="text-slate-500 font-semibold block">Select Contact Lead</label>
              <select
                required
                value={directMailInputs.leadId}
                onChange={(e) => setDirectMailInputs({ ...directMailInputs, leadId: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none"
              >
                <option value="">Select Target...</option>
                {leadsList.map(l => (
                  <option key={l._id} value={l._id}>{l.name} ({l.company})</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-slate-500 font-semibold block">Template Pitch File</label>
              <select
                value={directMailInputs.templateId}
                onChange={(e) => setDirectMailInputs({ ...directMailInputs, templateId: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none"
              >
                {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-slate-500 font-semibold block">Subject Heading</label>
              <input
                type="text"
                required
                value={directMailInputs.customSubject}
                onChange={(e) => setDirectMailInputs({ ...directMailInputs, customSubject: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-slate-500 font-semibold block">Email Body</label>
              <textarea
                required
                rows="6"
                value={directMailInputs.customBody}
                onChange={(e) => setDirectMailInputs({ ...directMailInputs, customBody: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-750 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-800 dark:text-white focus:outline-none font-mono text-[10px] leading-relaxed"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-indigo-500/20"
            >
              <Send className="w-4 h-4" /> Dispatch Email Pitch
            </button>
          </form>
        </div>

        {/* Right Column Outgoing delivery logs feed */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex flex-col h-[520px]">
          <h3 className="font-bold text-slate-900 dark:text-white text-base mb-4 shrink-0 flex items-center gap-1.5">
            <Clock className="w-5 h-5 text-emerald-500" />
            Communication Delivery Log
          </h3>

          <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 text-xs">
            {emailLogs.map(log => (
              <div key={log.id} className="border border-slate-100 dark:border-slate-800 p-3 rounded-xl hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                <div className="flex justify-between items-start mb-1.5">
                  <span className="font-bold text-slate-850 dark:text-slate-200 truncate max-w-[150px]">{log.recipient}</span>
                  {getStatusBadge(log.status)}
                </div>
                <div className="text-[10px] text-slate-500 leading-snug">{log.subject}</div>
                <div className="mt-2.5 flex items-center justify-between text-[9px] text-slate-400">
                  <span>Template: {log.template}</span>
                  <span>{new Date(log.date).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Preset templates list below */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
        <h3 className="font-bold text-slate-900 dark:text-white text-base mb-4">Preset Email Templates</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {templates.map(temp => (
            <div key={temp.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex flex-col justify-between">
              <div>
                <h5 className="font-bold text-xs text-slate-800 dark:text-white mb-2 flex items-center gap-1">
                  <FileText className="w-4 h-4 text-brand-500" />
                  {temp.name}
                </h5>
                <span className="text-[10px] block font-semibold text-slate-450 truncate">Subject: {temp.subject}</span>
                <p className="text-[10px] text-slate-400 mt-2 line-clamp-4 font-mono leading-relaxed whitespace-pre-wrap">{temp.body}</p>
              </div>
              <button
                onClick={() => handleOpenEditTemplate(temp)}
                className="mt-4 w-full py-1.5 border border-slate-200 hover:bg-white dark:border-slate-750 dark:hover:bg-slate-800 text-[10px] text-slate-500 hover:text-slate-850 font-bold rounded-lg transition-all"
              >
                Modify Body Text
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Edit Template Modal */}
      <Modal
        isOpen={isEditingTemplate}
        onClose={() => setIsEditingTemplate(false)}
        title={`Edit Template: ${selectedTemplate?.name}`}
      >
        <form onSubmit={handleSaveTemplate} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="text-slate-500 font-semibold">Template Name</label>
            <input
              type="text"
              required
              value={templateInputs.name}
              onChange={(e) => setTemplateInputs({ ...templateInputs, name: e.target.value })}
              className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-850 dark:text-white"
            />
          </div>
          <div className="space-y-1">
            <label className="text-slate-500 font-semibold">Subject Heading</label>
            <input
              type="text"
              required
              value={templateInputs.subject}
              onChange={(e) => setTemplateInputs({ ...templateInputs, subject: e.target.value })}
              className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-850 dark:text-white"
            />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-slate-500 font-semibold">Body Content</label>
              <span className="text-[10px] text-slate-400">Variables allowed: {"{{Name}}, {{Company}}, {{AgentName}}"}</span>
            </div>
            <textarea
              required
              rows="8"
              value={templateInputs.body}
              onChange={(e) => setTemplateInputs({ ...templateInputs, body: e.target.value })}
              className="w-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl text-slate-850 dark:text-white font-mono leading-relaxed"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsEditingTemplate(false)}
              className="px-4 py-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-500 font-bold rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl"
            >
              Save Template Changes
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Emails;
