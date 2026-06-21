import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6 space-y-5 max-w-md mx-auto">
      <div className="p-4 bg-rose-500/10 text-rose-500 rounded-full border border-rose-500/15">
        <ShieldAlert className="w-16 h-16 animate-bounce-short" />
      </div>
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white font-sans">
        Unauthorized Access
      </h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
        Your current credentials or user role permissions do not authorize you to view this section. If you believe this is a mistake, contact your supervisor or Admin team.
      </p>
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-1.5 px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm rounded-xl transition-all shadow-md"
      >
        <ArrowLeft className="w-4 h-4" /> Return to Dashboard
      </button>
    </div>
  );
};

export default Unauthorized;
