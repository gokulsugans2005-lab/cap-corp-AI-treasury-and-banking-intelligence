import React, { useState } from 'react';
import { useTreasuryStore } from './mockData';
import ExecutiveDashboard from './ExecutiveDashboard';
import Reconciliation from './Reconciliation';
import RoundTripping from './RoundTripping';
import BankCharges from './BankCharges';
import IdleFunds from './IdleFunds';
import Signatories from './Signatories';
import DataUpload from './DataUpload';
import AiEngine from './AiEngine';
import RiskReports from './RiskReports';
import Settings from './Settings';
import { 
  LayoutDashboard, 
  RefreshCw, 
  RotateCcw, 
  DollarSign, 
  Briefcase, 
  PenTool, 
  Upload, 
  Sparkles, 
  FileCheck, 
  Settings as SettingsIcon,
  LogOut,
  User,
  Database
} from 'lucide-react';

interface DashboardLayoutProps {
  user: any;
  onLogout: () => void;
}

export default function DashboardLayout({ user, onLogout }: DashboardLayoutProps) {
  // Instantiate shared react store
  const store = useTreasuryStore();
  const { dbMode } = store;

  const [activeTab, setActiveTab] = useState('dashboard');

  const navItems = [
    { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
    { id: 'reconciliation', label: 'Bank Reconciliation', icon: RefreshCw },
    { id: 'round_tripping', label: 'Round Tripping', icon: RotateCcw },
    { id: 'bank_charges', label: 'Bank Charges Audits', icon: DollarSign },
    { id: 'idle_funds', label: 'Idle Funds sweeps', icon: Briefcase },
    { id: 'signatories', label: 'Signatories compliance', icon: PenTool },
    { id: 'upload', label: 'Data Upload Center', icon: Upload },
    { id: 'ai_engine', label: 'AI Insights Engine', icon: Sparkles },
    { id: 'reports', label: 'Risk Reports', icon: FileCheck },
    { id: 'settings', label: 'Settings', icon: SettingsIcon }
  ];

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Sidebar navigation */}
      <aside className="w-64 bg-slate-900 border-r border-white/10 flex flex-col justify-between flex-shrink-0">
        <div className="flex-1 py-6">
          {/* Logo container */}
          <div className="px-6 pb-6 border-b border-white/10 mb-6 flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-violet-500 rounded-lg flex items-center justify-center font-bold text-white text-sm shadow-glow">
              CP
            </div>
            <div>
              <span className="font-display font-black text-sm tracking-widest text-white block">CAPAI</span>
              <span className="text-[9px] font-semibold text-indigo-400 tracking-wider block uppercase">Treasury Suite</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1 px-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isSelected = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer text-left ${isSelected ? 'bg-indigo-600 text-white shadow-glow' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Footer Panel */}
        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
            <span className="flex items-center gap-1.5">
              <Database size={12} className={dbMode === 'Supabase Mode' ? 'text-emerald-400' : 'text-yellow-400'} />
              {dbMode}
            </span>
          </div>
          
          <div className="flex items-center justify-between bg-white/5 border border-white/5 rounded-lg p-2">
            <div className="flex items-center gap-2 min-w-0">
              <User size={14} className="text-indigo-400 flex-shrink-0" />
              <span className="text-xs text-slate-300 font-semibold truncate">
                {user?.user_metadata?.full_name || user?.email || 'Demo Mode'}
              </span>
            </div>
            <button
              onClick={onLogout}
              className="text-slate-400 hover:text-white cursor-pointer"
              title="Logout"
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Panel Content */}
      <main className="flex-1 p-8 overflow-y-auto h-screen max-w-7xl mx-auto">
        {activeTab === 'dashboard' && <ExecutiveDashboard store={store} />}
        {activeTab === 'reconciliation' && <Reconciliation store={store} />}
        {activeTab === 'round_tripping' && <RoundTripping store={store} />}
        {activeTab === 'bank_charges' && <BankCharges store={store} />}
        {activeTab === 'idle_funds' && <IdleFunds store={store} />}
        {activeTab === 'signatories' && <Signatories store={store} />}
        {activeTab === 'upload' && <DataUpload store={store} />}
        {activeTab === 'ai_engine' && <AiEngine store={store} />}
        {activeTab === 'reports' && <RiskReports store={store} />}
        {activeTab === 'settings' && <Settings store={store} />}
      </main>
    </div>
  );
}
