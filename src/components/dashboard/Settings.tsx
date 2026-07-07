import React, { useState } from 'react';
import { Database, Shield, Sliders, RefreshCw, Copy, Check } from 'lucide-react';

interface SettingsProps {
  store: any;
}

export default function Settings({ store }: SettingsProps) {
  const {
    dbMode, setDbMode,
    minLoopAmount, setMinLoopAmount,
    maxLoopWindow, setMaxLoopWindow,
    targetSweepRate, setTargetSweepRate,
    resetAllData
  } = store;

  const [supabaseUrl, setSupabaseUrl] = useState(() => localStorage.getItem('capai_settings_sb_url') || '');
  const [supabaseKey, setSupabaseKey] = useState(() => localStorage.getItem('capai_settings_sb_key') || '');
  const [isSaved, setIsSaved] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const handleSaveConnection = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('capai_settings_sb_url', supabaseUrl);
    localStorage.setItem('capai_settings_sb_key', supabaseKey);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleCopyDDL = () => {
    navigator.clipboard.writeText(ddlSql);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const ddlSql = `-- CAPAI Treasury Schema Setup
CREATE TABLE IF NOT EXISTS accounts (
    id VARCHAR(50) PRIMARY KEY,
    account_number VARCHAR(50) UNIQUE NOT NULL,
    bank_name VARCHAR(100) NOT NULL,
    account_name VARCHAR(100) NOT NULL,
    currency VARCHAR(10) DEFAULT 'USD',
    balance DECIMAL(15, 2) DEFAULT 0.00,
    status VARCHAR(50) DEFAULT 'Active',
    yield_rate DECIMAL(5, 4) DEFAULT 0.00,
    sweep_enabled BOOLEAN DEFAULT FALSE,
    target_balance DECIMAL(15, 2) DEFAULT 0.00
);

CREATE TABLE IF NOT EXISTS transactions (
    id VARCHAR(50) PRIMARY KEY,
    account_id VARCHAR(50) REFERENCES accounts(id),
    booking_date DATE NOT NULL,
    value_date DATE NOT NULL,
    description TEXT,
    amount DECIMAL(15, 2) NOT NULL,
    transaction_type VARCHAR(10),
    reference_number VARCHAR(100),
    status VARCHAR(50) DEFAULT 'unreconciled'
);`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-white tracking-wide">
          System Configuration & Integrations
        </h1>
        <p className="text-slate-400 mt-1">
          Adjust treasury threshold tolerances, database sync connections, and copy schema logs.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Form Settings */}
        <div className="space-y-6">
          {/* Connection Settings */}
          <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-4">
              <Database size={20} className="text-indigo-400" />
              Supabase Connection Credentials
            </h2>
            <form onSubmit={handleSaveConnection} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Supabase Project URL
                </label>
                <input
                  type="text"
                  value={supabaseUrl}
                  onChange={(e) => setSupabaseUrl(e.target.value)}
                  placeholder="https://your-project.supabase.co"
                  className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Supabase Public Anon Key
                </label>
                <input
                  type="password"
                  value={supabaseKey}
                  onChange={(e) => setSupabaseKey(e.target.value)}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
              <div className="flex items-center gap-4">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-violet-500 text-white font-semibold rounded-lg hover:shadow-glow hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 text-sm cursor-pointer"
                >
                  Save Connection Details
                </button>
                {isSaved && (
                  <span className="text-emerald-400 text-sm font-medium flex items-center gap-1">
                    <Check size={16} /> Saved!
                  </span>
                )}
              </div>
            </form>
          </div>

          {/* Operational Mode switcher */}
          <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-4">
              <Shield size={20} className="text-indigo-400" />
              Operational Mode
            </h2>
            <div className="space-y-3">
              <label className="flex items-center gap-3 p-3 bg-slate-950 border border-white/10 rounded-lg cursor-pointer hover:border-indigo-500 transition-colors">
                <input
                  type="radio"
                  name="dbMode"
                  value="Mock/Local Mode"
                  checked={dbMode === 'Mock/Local Mode'}
                  onChange={() => setDbMode('Mock/Local Mode')}
                  className="text-indigo-500 focus:ring-0"
                />
                <div>
                  <span className="font-semibold text-white block">Mock/Local Mode</span>
                  <span className="text-slate-400 text-xs">Operate using pre-loaded sandboxed browser data.</span>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 bg-slate-950 border border-white/10 rounded-lg cursor-pointer hover:border-indigo-500 transition-colors">
                <input
                  type="radio"
                  name="dbMode"
                  value="Supabase Mode"
                  checked={dbMode === 'Supabase Mode'}
                  onChange={() => setDbMode('Supabase Mode')}
                  className="text-indigo-500 focus:ring-0"
                />
                <div>
                  <span className="font-semibold text-white block">Supabase Mode</span>
                  <span className="text-slate-400 text-xs">Direct integration with your live Supabase cloud database.</span>
                </div>
              </label>
            </div>
          </div>

          {/* Alert limits */}
          <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-4">
              <Sliders size={20} className="text-indigo-400" />
              Treasury Threshold Rules
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Min Loop Amount ($)
                </label>
                <input
                  type="number"
                  value={minLoopAmount}
                  onChange={(e) => setMinLoopAmount(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Loop Time Limit (Days)
                </label>
                <input
                  type="number"
                  value={maxLoopWindow}
                  onChange={(e) => setMaxLoopWindow(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Target Sweep Yield (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={targetSweepRate}
                  onChange={(e) => setTargetSweepRate(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Reset button */}
          <button
            onClick={() => {
              if (window.confirm("Are you sure you want to reset all configurations and transactions to default?")) {
                resetAllData();
              }
            }}
            className="w-full py-2.5 bg-red-600/10 border border-red-500/35 text-red-400 rounded-lg hover:bg-red-600/20 transition-all font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <RefreshCw size={16} /> Reset Database Registers to Default
          </button>
        </div>

        {/* Right Column: SQL script */}
        <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6 flex flex-col h-full">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Database size={20} className="text-indigo-400" />
              Postgres SQL Schema
            </h2>
            <button
              onClick={handleCopyDDL}
              className="flex items-center gap-1 text-slate-400 hover:text-white text-xs bg-white/5 border border-white/10 rounded-md px-2.5 py-1.5 transition-colors cursor-pointer"
            >
              {isCopied ? (
                <>
                  <Check size={14} className="text-emerald-400" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy size={14} />
                  <span>Copy SQL</span>
                </>
              )}
            </button>
          </div>
          <p className="text-slate-400 text-sm mb-4">
            Run the script below in your Supabase SQL Editor to establish matching tables.
          </p>
          <pre className="bg-slate-950 border border-white/10 rounded-lg p-4 font-mono text-xs text-indigo-300 overflow-auto flex-1 max-h-[480px]">
            <code>{ddlSql}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
