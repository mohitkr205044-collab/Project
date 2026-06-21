import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import Skeleton from '../components/common/Skeleton';
import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  Download,
  FileSpreadsheet,
  FileText,
  Users,
  Compass,
  DollarSign,
  TrendingUp,
  Award,
  Filter
} from 'lucide-react';

const COLORS = ['#3b66e8', '#818cf8', '#34d399', '#f59e0b', '#f43f5e', '#a855f7'];

const Reports = () => {
  const { user } = useAuth();
  const { addToast } = useNotification();

  const [loading, setLoading] = useState(true);
  const [activeReport, setActiveReport] = useState('sales'); // sales, conversion, employees
  const [reportData, setReportData] = useState(null);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/reports/analytics');
      if (res.data?.success) {
        setReportData(res.data.data);
      }
    } catch (err) {
      addToast('Failed to compile reports data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, []);

  const exportToExcel = () => {
    try {
      let sheetData = [];
      let fileName = 'CRM_Report';

      if (activeReport === 'sales') {
        sheetData = reportData.dealsByStage.map(item => ({
          'Pipeline Stage': item.stage,
          'Number of Deals': item.count,
          'Gross Value ($)': item.value
        }));
        fileName = 'Sales_Pipeline_Report.xlsx';
      } else if (activeReport === 'conversion') {
        sheetData = reportData.leadsByStatus.map(item => ({
          'Lead Status': item.status,
          'Total Count': item.count
        }));
        fileName = 'Lead_Conversion_Report.xlsx';
      } else {
        sheetData = reportData.employeePerformance.map(emp => ({
          'Employee Name': emp.name,
          'Role': emp.role,
          'Leads Managed': emp.leadsManaged,
          'Leads Won': emp.leadsWon,
          'Conversion Rate (%)': emp.conversionRate,
          'Revenue Generated ($)': emp.revenueGenerated,
          'Tasks Completed': emp.completedTasks,
          'Tasks Pending': emp.pendingTasks
        }));
        fileName = 'Employee_Performance_Report.xlsx';
      }

      const worksheet = XLSX.utils.json_to_sheet(sheetData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'CRM Data');
      
      // Auto-fit column widths
      const maxLens = sheetData.reduce((acc, row) => {
        Object.keys(row).forEach((key) => {
          acc[key] = Math.max(acc[key] || 0, String(row[key]).length, key.length);
        });
        return acc;
      }, {});
      worksheet['!cols'] = Object.keys(maxLens).map(key => ({ wch: maxLens[key] + 3 }));

      XLSX.writeFile(workbook, fileName);
      addToast('Excel spreadsheet exported', 'success');
    } catch (err) {
      addToast('Failed to compile Excel file', 'error');
    }
  };

  const exportToPDF = () => {
    try {
      const doc = new jsPDF();
      doc.setFont('Helvetica', 'normal');

      // Header branding card style
      doc.setFillColor(30, 41, 59); // slate-800
      doc.rect(0, 0, 210, 40, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.text("ApexCRM Enterprise Reports Ledger", 15, 26);
      
      doc.setFontSize(10);
      doc.text(`Generated on: ${new Date().toLocaleDateString()} | User ID: ${user?.email}`, 15, 33);

      doc.setTextColor(30, 41, 59);
      doc.setFontSize(14);

      if (activeReport === 'sales') {
        doc.text("Sales Pipeline Aggregates Summary", 15, 55);
        let startY = 65;
        doc.setFontSize(10);
        doc.setFont('Helvetica', 'bold');
        doc.text("Pipeline Stage", 15, startY);
        doc.text("Deals Count", 90, startY);
        doc.text("Value USD ($)", 140, startY);
        doc.line(15, startY + 2, 195, startY + 2);
        
        doc.setFont('Helvetica', 'normal');
        reportData.dealsByStage.forEach((deal) => {
          startY += 10;
          doc.text(String(deal.stage), 15, startY);
          doc.text(String(deal.count), 90, startY);
          doc.text(`$${deal.value.toLocaleString()}`, 140, startY);
        });
      } else if (activeReport === 'conversion') {
        doc.text("Lead Status Conversion Ledger", 15, 55);
        let startY = 65;
        doc.setFontSize(10);
        doc.setFont('Helvetica', 'bold');
        doc.text("Lead status", 15, startY);
        doc.text("Count", 100, startY);
        doc.line(15, startY + 2, 195, startY + 2);

        doc.setFont('Helvetica', 'normal');
        reportData.leadsByStatus.forEach((lead) => {
          startY += 10;
          doc.text(String(lead.status), 15, startY);
          doc.text(String(lead.count), 100, startY);
        });
      } else {
        doc.text("Employee Performance KPIs Ledger", 15, 55);
        let startY = 65;
        doc.setFontSize(9);
        doc.setFont('Helvetica', 'bold');
        doc.text("Employee", 15, startY);
        doc.text("Role", 55, startY);
        doc.text("Managed / Won", 95, startY);
        doc.text("Conv %", 130, startY);
        doc.text("Rev Generated", 160, startY);
        doc.line(15, startY + 2, 195, startY + 2);

        doc.setFont('Helvetica', 'normal');
        reportData.employeePerformance.forEach((emp) => {
          startY += 10;
          doc.text(String(emp.name), 15, startY);
          doc.text(String(emp.role), 55, startY);
          doc.text(`${emp.leadsManaged} / ${emp.leadsWon}`, 95, startY);
          doc.text(`${emp.conversionRate}%`, 130, startY);
          doc.text(`$${emp.revenueGenerated.toLocaleString()}`, 160, startY);
        });
      }

      doc.save(`CRM_${activeReport}_report.pdf`);
      addToast('PDF Document exported', 'success');
    } catch (err) {
      addToast('Failed to compile PDF document', 'error');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <Skeleton className="h-64 w-full" count={4} />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white font-sans">
            Reports & Analytics
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Export comprehensive sales pipelining, lead status conversions, and employee KPIs.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={exportToExcel}
            className="flex items-center justify-center gap-1.5 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-350 text-xs font-semibold rounded-xl transition-all"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-500" /> Export Excel
          </button>
          <button
            onClick={exportToPDF}
            className="flex items-center justify-center gap-1.5 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-350 text-xs font-semibold rounded-xl transition-all"
          >
            <FileText className="w-4 h-4 text-rose-500" /> Export PDF
          </button>
        </div>
      </div>

      {/* Selector Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-6">
        <button
          onClick={() => setActiveReport('sales')}
          className={`pb-4 text-sm font-semibold transition-all border-b-2 ${
            activeReport === 'sales'
              ? 'border-brand-500 text-brand-500'
              : 'border-transparent text-slate-400 hover:text-slate-650'
          }`}
        >
          Sales Pipeline Valuations
        </button>
        <button
          onClick={() => setActiveReport('conversion')}
          className={`pb-4 text-sm font-semibold transition-all border-b-2 ${
            activeReport === 'conversion'
              ? 'border-brand-500 text-brand-500'
              : 'border-transparent text-slate-400 hover:text-slate-650'
          }`}
        >
          Leads Conversion Summary
        </button>
        <button
          onClick={() => setActiveReport('employees')}
          className={`pb-4 text-sm font-semibold transition-all border-b-2 ${
            activeReport === 'employees'
              ? 'border-brand-500 text-brand-500'
              : 'border-transparent text-slate-400 hover:text-slate-650'
          }`}
        >
          Employee KPI Performance
        </button>
      </div>

      {/* Render Active Report charts & tables */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Column */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm lg:col-span-2">
          <h3 className="font-bold text-slate-900 dark:text-white text-base mb-6">
            {activeReport === 'sales' && 'Sales Stage Value Breakdown'}
            {activeReport === 'conversion' && 'Status Lead Counts Breakdown'}
            {activeReport === 'employees' && 'Revenue Generated by Representative'}
          </h3>

          <div className="h-[300px]">
            {activeReport === 'sales' && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={reportData?.dealsByStage} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
                  <XAxis dataKey="stage" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip formatter={(value) => [`$${value}`, 'Deals Value']} />
                  <Bar dataKey="value" fill="#3b66e8" radius={[4, 4, 0, 0]}>
                    {reportData?.dealsByStage.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}

            {activeReport === 'conversion' && (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={reportData?.leadsByStatus}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    label
                  >
                    {reportData?.leadsByStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}

            {activeReport === 'employees' && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={reportData?.employeePerformance} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip formatter={(value) => [`$${value}`, 'Revenue Closed']} />
                  <Bar dataKey="revenueGenerated" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Data Table Column */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm overflow-hidden flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base mb-4">Report Ledger</h3>
            
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1 text-xs">
              {activeReport === 'sales' && reportData?.dealsByStage.map(item => (
                <div key={item.stage} className="flex justify-between items-center p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl">
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-200 block">{item.stage}</span>
                    <span className="text-[10px] text-slate-400">{item.count} deals listed</span>
                  </div>
                  <span className="font-extrabold text-slate-900 dark:text-white">
                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(item.value)}
                  </span>
                </div>
              ))}

              {activeReport === 'conversion' && reportData?.leadsByStatus.map(item => (
                <div key={item.status} className="flex justify-between items-center p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl">
                  <span className="font-bold text-slate-800 dark:text-slate-200">{item.status}</span>
                  <span className="font-extrabold text-brand-500 bg-brand-500/10 px-2 py-0.5 rounded-full">
                    {item.count} leads
                  </span>
                </div>
              ))}

              {activeReport === 'employees' && reportData?.employeePerformance.map(emp => (
                <div key={emp.id} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-2">
                  <div className="flex justify-between">
                    <span className="font-bold text-slate-800 dark:text-slate-200">{emp.name}</span>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">{emp.role}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500">
                    <div>Leads Won: <span className="font-semibold text-slate-750 dark:text-slate-200">{emp.leadsWon} / {emp.leadsManaged}</span></div>
                    <div>Conv Rate: <span className="font-semibold text-slate-750 dark:text-slate-200">{emp.conversionRate}%</span></div>
                    <div>Tasks Completed: <span className="font-semibold text-slate-750 dark:text-slate-200">{emp.completedTasks}</span></div>
                    <div className="col-span-2 text-brand-500 font-bold">Revenue: {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(emp.revenueGenerated)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
