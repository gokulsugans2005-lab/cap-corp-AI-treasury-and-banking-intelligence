import React, { useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { DollarSign, Landmark, Sparkles, TrendingUp } from 'lucide-react';

interface IdleFundsProps {
  store: any;
}

export default function IdleFunds({ store }: IdleFundsProps) {
  const { accounts, setAccounts, targetSweepRate } = store;

  const targetRate = targetSweepRate / 100; // 4.5% or user rate

  // Calculations
  const totalBalance = accounts.reduce((acc: number, val: any) => acc + val.balance, 0);
  const idleAccounts = accounts.filter((a: any) => a.yield_rate < 0.01);
  const totalIdleCash = idleAccounts.reduce((acc: number, val: any) => acc + val.balance, 0);

  const currentWeightedReturn = accounts.reduce((acc: number, val: any) => acc + (val.balance * val.yield_rate), 0);
  const currentBlendedYield = totalBalance > 0 ? (currentWeightedReturn / totalBalance) * 100 : 0;

  // Sweep calculations
  let totalSweepable = 0;
  let totalAnnualGain = 0;

  const sweepPlan = accounts.map((a: any) => {
    const sweepable = Math.max(0, a.balance - a.target_balance);
    const yieldGain = a.yield_rate < targetRate ? sweepable * (targetRate - a.yield_rate) : 0;
    
    totalSweepable += sweepable;
    totalAnnualGain += yieldGain;

    return {
      ...a,
      sweepable,
      annualGain: yieldGain
    };
  });

  const optimizedBlendedYield = totalBalance > 0 
    ? ((currentWeightedReturn + totalAnnualGain) / totalBalance) * 100 
    : 0;

  const [sweepLog, setSweepLog] = useState<string[]>([]);
  const [isOptimized, setIsOptimized] = useState(false);

  const handleSweepSimulation = () => {
    // Simulate sweep action: reallocate excess balances to high-yield pool
    const logs: string[] = [];
    const updatedAccounts = accounts.map((a: any) => {
      const sweepable = Math.max(0, a.balance - a.target_balance);
      if (sweepable > 0 && a.yield_rate < targetRate) {
        logs.push(`Sweeped $${sweepable.toLocaleString()} from ${a.account_number} to High-Yield Sweep Pool @ ${(targetRate * 100).toFixed(2)}%`);
        return {
          ...a,
          balance: a.target_balance, // keep target balance
          yield_rate: targetRate // raise yield rate on swept portion (simulated)
        };
      }
      return a;
    });

    // Add high-yield swept account to list
    const poolAccountIdx = updatedAccounts.findIndex((a: any) => a.account_number === 'BARC-USD-5531');
    if (poolAccountIdx !== -1) {
      updatedAccounts[poolAccountIdx].balance += totalSweepable;
    }

    setAccounts(updatedAccounts);
    setSweepLog(logs);
    setIsOptimized(true);
    alert("Dynamic Cash Sweep simulation successful! Blended yield optimized.");
  };

  const COLORS = ['#1F3FBF', '#3D7EFF', '#84ADFF', '#DDF4FF', '#EF4444'];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-display font-bold text-white tracking-wide">
          Idle Funds Monitoring
        </h1>
        <p className="text-slate-400 mt-1">
          Monitor non-interest bearing corporate accounts and execute automated overnight sweeps.
        </p>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/50 border border-white/10 rounded-xl p-4">
          <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Total Idle Cash</div>
          <div className="text-xl font-bold text-white">${totalIdleCash.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
        </div>
        <div className="bg-slate-900/50 border border-white/10 rounded-xl p-4">
          <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Sweepable Margin</div>
          <div className="text-xl font-bold text-emerald-400">${totalSweepable.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
        </div>
        <div className="bg-slate-900/50 border border-white/10 rounded-xl p-4">
          <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Annualized Yield Gain</div>
          <div className="text-xl font-bold text-emerald-400">${totalAnnualGain.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
        </div>
        <div className="bg-slate-900/50 border border-white/10 rounded-xl p-4">
          <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Blended Portfolio Yield</div>
          <div className="text-xl font-bold text-indigo-400">
            {currentBlendedYield.toFixed(2)}% ➔ {optimizedBlendedYield.toFixed(2)}%
          </div>
        </div>
      </div>

      {/* Grid: Charts and Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Horizontal Bar Chart of Sweepable Margins */}
        <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6">
          <h3 className="text-lg font-bold text-white mb-4">Sweepable Margins by Account</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sweepPlan} layout="vertical">
                <XAxis type="number" stroke="#64748b" fontSize={11} />
                <YAxis dataKey="account_number" type="category" stroke="#64748b" fontSize={11} width={100} />
                <Tooltip
                  formatter={(value: any) => [`$${value.toLocaleString()}`, 'Sweepable']}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }}
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                />
                <Bar dataKey="sweepable" radius={[0, 4, 4, 0]}>
                  {sweepPlan.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sweep plan ledger */}
        <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6 flex flex-col h-full justify-between">
          <div>
            <h3 className="text-lg font-bold text-white mb-4">Yield Optimization Sweep Plan</h3>
            <div className="overflow-x-auto max-h-[190px]">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400 font-bold uppercase tracking-wider pb-2">
                    <th className="py-2 px-3">Bank</th>
                    <th className="py-2 px-3">Account</th>
                    <th className="py-2 px-3">Balance</th>
                    <th className="py-2 px-3">Target Buffer</th>
                    <th className="py-2 px-3 text-emerald-400">Sweepable</th>
                    <th className="py-2 px-3">Yield Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-200">
                  {sweepPlan.map((a: any) => (
                    <tr key={a.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-2 px-3">{a.bank_name}</td>
                      <td className="py-2 px-3 font-mono">{a.account_number}</td>
                      <td className="py-2 px-3">${a.balance.toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                      <td className="py-2 px-3">${a.target_balance.toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                      <td className="py-2 px-3 font-bold text-emerald-400">${a.sweepable.toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                      <td className="py-2 px-3 font-mono">{(a.yield_rate * 100).toFixed(2)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <button
            onClick={handleSweepSimulation}
            disabled={isOptimized}
            className="mt-4 w-full py-2.5 bg-gradient-to-r from-indigo-500 to-violet-500 text-white font-semibold rounded-lg hover:shadow-glow hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:hover:shadow-none disabled:hover:scale-100 transition-all text-xs flex items-center justify-center gap-2 cursor-pointer"
          >
            <TrendingUp size={14} /> Execute Cash Sweep Rebalancing
          </button>
        </div>
      </div>

      {/* Simulation Logs */}
      {sweepLog.length > 0 && (
        <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6 space-y-2 animate-fadeIn">
          <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
            <Sparkles size={14} className="text-emerald-400" />
            Sweep Transaction Settlement Receipts
          </h4>
          <div className="bg-slate-950 border border-white/5 rounded-lg p-4 font-mono text-[11px] text-emerald-400 space-y-1">
            {sweepLog.map((log, idx) => (
              <div key={idx}>[SETTLED] {log}</div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
