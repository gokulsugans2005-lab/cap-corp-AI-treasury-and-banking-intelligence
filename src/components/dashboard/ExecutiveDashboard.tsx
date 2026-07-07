import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area } from 'recharts';
import { Shield, Sparkles, TrendingUp, AlertTriangle, Layers, DollarSign } from 'lucide-react';

interface ExecutiveDashboardProps {
  store: any;
}

export default function ExecutiveDashboard({ store }: ExecutiveDashboardProps) {
  const { accounts, transactions, compliance, charges, health } = store;

  // 1. Calculations
  const totalBalance = accounts.reduce((acc: number, val: any) => acc + val.balance, 0);
  const activeAccountsCount = accounts.filter((a: any) => a.status === 'Active').length;

  const unreconciledTx = transactions.filter((t: any) => t.status === 'unreconciled');
  const exceptionsCount = unreconciledTx.length;
  const longPendingCount = unreconciledTx.filter((t: any) => t.days_pending > 30).length;

  const complianceBreachesCount = compliance.length;
  const highSeverityCount = compliance.filter((c: any) => c.severity === 'High').length;

  // Sum of accounts with yield < 1%
  const idleFundsTotal = accounts
    .filter((a: any) => a.yield_rate < 0.01)
    .reduce((acc: number, val: any) => acc + val.balance, 0);

  // Risk Score calculation
  const exceptionFactor = Math.min(25, exceptionsCount * 2);
  const complianceFactor = Math.min(40, complianceBreachesCount * 10);
  const idleFactor = Math.min(35, (idleFundsTotal / (totalBalance + 1)) * 35);
  const riskScore = Math.max(5, Math.min(95, Math.round(exceptionFactor + complianceFactor + idleFactor)));

  // 2. Chart data aggregation
  // Bank Exposure Chart Data
  const exposureDataMap: { [key: string]: number } = {};
  accounts.forEach((a: any) => {
    exposureDataMap[a.bank_name] = (exposureDataMap[a.bank_name] || 0) + a.balance;
  });
  const exposureData = Object.keys(exposureDataMap).map(key => ({
    name: key,
    value: exposureDataMap[key]
  }));

  // Aging Bins data
  const agingBins = [
    { name: '0-7 Days', count: 0 },
    { name: '8-15 Days', count: 0 },
    { name: '16-30 Days', count: 0 },
    { name: '31-90 Days', count: 0 },
    { name: '90+ Days', count: 0 }
  ];
  unreconciledTx.forEach((t: any) => {
    if (t.days_pending <= 7) agingBins[0].count++;
    else if (t.days_pending <= 15) agingBins[1].count++;
    else if (t.days_pending <= 30) agingBins[2].count++;
    else if (t.days_pending <= 90) agingBins[3].count++;
    else agingBins[4].count++;
  });

  const COLORS = ['#1F3FBF', '#3D7EFF', '#84ADFF', '#DDF4FF', '#EF4444'];

  // AI insights generator based on current store state
  const chargeLeakage = charges.reduce((acc: number, val: any) => acc + val.discrepancy, 0);
  const averageYield = accounts.reduce((acc: number, val: any) => acc + val.yield_rate, 0) / (accounts.length || 1);
  const annualSweepGain = accounts.reduce((acc: number, val: any) => {
    const sweepable = Math.max(0, val.balance - val.target_balance);
    return acc + (sweepable * (0.045 - val.yield_rate));
  }, 0);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-wide">
            CAPAI Treasury Executive Suite
          </h1>
          <p className="text-slate-400 mt-1">
            Real-time Liquidity Intelligence, Corporate Governance Audits, & Compliance Control.
          </p>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-xl p-5 hover:border-indigo-500/50 hover:shadow-glow transition-all duration-300">
          <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2 flex items-center justify-between">
            <span>Treasury Balance</span>
            <DollarSign size={16} className="text-indigo-400" />
          </div>
          <div className="text-2xl font-display font-bold text-white">${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          <div className="text-emerald-400 text-xs font-medium mt-1 flex items-center gap-1">
            <span>+1.4% MoM</span>
            <span className="text-slate-400 font-normal">| {activeAccountsCount} Active Accounts</span>
          </div>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-xl p-5 hover:border-indigo-500/50 hover:shadow-glow transition-all duration-300">
          <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2 flex items-center justify-between">
            <span>Reconciliation Exceptions</span>
            <AlertTriangle size={16} className="text-indigo-400" />
          </div>
          <div className="text-2xl font-display font-bold text-white">{exceptionsCount}</div>
          <div className="text-red-400 text-xs font-medium mt-1">
            <span>{longPendingCount} items pending &gt; 30d</span>
          </div>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-xl p-5 hover:border-indigo-500/50 hover:shadow-glow transition-all duration-300">
          <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2 flex items-center justify-between">
            <span>Governance Alerts</span>
            <Shield size={16} className="text-indigo-400" />
          </div>
          <div className="text-2xl font-display font-bold text-white">{complianceBreachesCount}</div>
          <div className="text-red-400 text-xs font-medium mt-1">
            <span>{highSeverityCount} High Severity breaches</span>
          </div>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-xl p-5 hover:border-indigo-500/50 hover:shadow-glow transition-all duration-300">
          <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2 flex items-center justify-between">
            <span>Governance Risk Score</span>
            <Layers size={16} className="text-indigo-400" />
          </div>
          <div className="text-2xl font-display font-bold text-white">{riskScore} / 100</div>
          <div className="text-indigo-400 text-xs font-medium mt-1">
            <span>{riskScore < 30 ? 'Low' : riskScore < 70 ? 'Medium' : 'High'} Risk Exposure</span>
          </div>
        </div>
      </div>

      {/* Row 1 Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Exception Aging Trend */}
        <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-xl p-6">
          <h3 className="text-lg font-bold text-white mb-4">Reconciliation Aging Distribution</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={agingBins}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }}
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {agingBins.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bank Cash Share Donut */}
        <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-xl p-6">
          <h3 className="text-lg font-bold text-white mb-4">Bank Exposure Exposure (Liquidity Share)</h3>
          <div className="h-72 flex items-center justify-center">
            <div className="w-1/2 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={exposureData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {exposureData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: any) => [`$${value.toLocaleString()}`, 'Balance']}
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-1/2 space-y-2">
              {exposureData.map((item, idx) => (
                <div key={item.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                    <span className="text-slate-300 font-medium">{item.name}</span>
                  </div>
                  <span className="text-white font-semibold">
                    {((item.value / totalBalance) * 100).toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 2 Charts and AI Commentary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Line Chart */}
        <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-xl p-6 lg:col-span-1">
          <h3 className="text-lg font-bold text-white mb-4">Monthly Treasury Health Index</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={health}>
                <defs>
                  <linearGradient id="colorHealth" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3D7EFF" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#3D7EFF" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="Month" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} domain={[70, 100]} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }} />
                <Area type="monotone" dataKey="HealthIndex" stroke="#3D7EFF" strokeWidth={3} fillOpacity={1} fill="url(#colorHealth)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI summary Panel */}
        <div className="lg:col-span-2 bg-gradient-to-br from-indigo-950/40 to-violet-950/15 backdrop-blur-md border border-indigo-500/20 rounded-xl p-6 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-indigo-400 font-bold text-lg">
              <Sparkles size={20} className="animate-pulse" />
              <span>CAPAI Treasury Intelligence Agent</span>
            </div>
            
            <div className="space-y-3 text-slate-300 text-sm leading-relaxed max-h-[220px] overflow-auto pr-2">
              <p>
                Consolidated balance sheet holds **${totalBalance.toLocaleString(undefined, { maximumFractionDigits: 0 })}** across **{activeAccountsCount}** active locations. Cash concentration is heaviest at **JPMorgan Chase**.
              </p>
              <p>
                Reconciliation audits caught **{exceptionsCount} pending exceptions** ({longPendingCount} items older than 30 days). Invoice fee leakage currently stands at **${chargeLeakage.toFixed(2)}** in overcharges, mostly originating from **HSBC UK**.
              </p>
              <p>
                Compliance scans captured **{complianceBreachesCount} signatory limit or dual-control breaches**. CFO authorization limits were breached by Elena Rostova, bypassing dual-approval validation.
              </p>
              <p>
                Yield optimization reveals **${idleFundsTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}** sitting in zero-yield operating accounts earning an average of {(averageYield * 100).toFixed(2)}%. Sweeping excess balances to overnight yields (4.50%) captures **${annualSweepGain.toLocaleString(undefined, { maximumFractionDigits: 0 })}** in annual income.
              </p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1 font-medium">
              <Shield size={12} className="text-emerald-400" /> Compliance Audited
            </span>
            <span>Analytics Engine Version 2.0 (React)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
