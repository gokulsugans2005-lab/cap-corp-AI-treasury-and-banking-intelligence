import React, { useState } from 'react';
import { Shield, ShieldAlert, ShieldCheck, UserCheck, UserPlus } from 'lucide-react';

interface SignatoriesProps {
  store: any;
}

export default function Signatories({ store }: SignatoriesProps) {
  const { signatories, setSignatories, compliance } = store;

  const totalSigs = signatories.length;
  const warningCount = compliance.filter((c: any) => c.status !== 'Blocked').length;
  const blockedCount = compliance.filter((c: any) => c.status === 'Blocked').length;
  const maxLimit = Math.max(...signatories.map((s: any) => s.signing_limit));

  const [activeTab, setActiveTab] = useState('logs');

  // Signatory form states
  const [sigName, setSigName] = useState('');
  const [sigDesig, setSigDesig] = useState('');
  const [sigLimit, setSigLimit] = useState(100000);
  const [sigRole, setSigRole] = useState('Group A');

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sigName || !sigDesig) {
      alert("Please fill in all officer registry inputs.");
      return;
    }

    const newSig = {
      id: `sig-${signatories.length + 1}`,
      name: sigName,
      designation: sigDesig,
      signing_limit: sigLimit,
      role: sigRole,
      status: 'Active'
    };

    setSignatories([...signatories, newSig]);
    setSigName('');
    setSigDesig('');
    setSigLimit(100000);
    alert(`Officer ${sigName} successfully registered under approval role ${sigRole}.`);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-display font-bold text-white tracking-wide">
          Signatory Compliance & Governance
        </h1>
        <p className="text-slate-400 mt-1">
          Validate transaction mandate compliance, dual-control protocols, and registered officer signing limits.
        </p>
      </div>

      {/* KPI Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/50 border border-white/10 rounded-xl p-4">
          <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Registered Officers</div>
          <div className="text-xl font-bold text-white">{totalSigs}</div>
        </div>
        <div className="bg-slate-900/50 border border-white/10 rounded-xl p-4">
          <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Compliance Warnings</div>
          <div className="text-xl font-bold text-yellow-400">{warningCount}</div>
        </div>
        <div className="bg-slate-900/50 border border-white/10 rounded-xl p-4">
          <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Blocked Violations</div>
          <div className="text-xl font-bold text-red-400">{blockedCount}</div>
        </div>
        <div className="bg-slate-900/50 border border-white/10 rounded-xl p-4">
          <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Max Mandate Threshold</div>
          <div className="text-xl font-bold text-indigo-400">${maxLimit.toLocaleString()}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/10">
        <button
          onClick={() => setActiveTab('logs')}
          className={`px-4 py-2 font-semibold text-sm border-b-2 cursor-pointer transition-colors ${activeTab === 'logs' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
        >
          🚨 Compliance Audit Logs
        </button>
        <button
          onClick={() => setActiveTab('directory')}
          className={`px-4 py-2 font-semibold text-sm border-b-2 cursor-pointer transition-colors ${activeTab === 'directory' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
        >
          📋 Authorized Signatory Registry
        </button>
        <button
          onClick={() => setActiveTab('register')}
          className={`px-4 py-2 font-semibold text-sm border-b-2 cursor-pointer transition-colors ${activeTab === 'register' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
        >
          ➕ Register Corporate Officer
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'logs' && (
        <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6 overflow-hidden">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-1.5">
            <ShieldAlert size={18} className="text-indigo-400" />
            Mandate Intercept Compliance Log
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">Booking Date</th>
                  <th className="py-3 px-4">Account</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Requested By</th>
                  <th className="py-3 px-4">Violation Trigger</th>
                  <th className="py-3 px-4">Severity</th>
                  <th className="py-3 px-4">Audit Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200">
                {compliance.map((c: any) => {
                  let alertClass = '';
                  let badge = '';
                  if (c.severity === 'High') {
                    alertClass = 'bg-red-500/5 text-red-300';
                    badge = 'px-2 py-0.5 rounded text-[10px] font-bold bg-red-600/20 text-red-400 border border-red-500/20';
                  } else if (c.severity === 'Medium') {
                    alertClass = 'bg-yellow-500/5 text-yellow-300';
                    badge = 'px-2 py-0.5 rounded text-[10px] font-bold bg-yellow-600/20 text-yellow-400 border border-yellow-500/20';
                  } else {
                    alertClass = 'bg-blue-500/5 text-blue-300';
                    badge = 'px-2 py-0.5 rounded text-[10px] font-bold bg-blue-600/20 text-blue-400 border border-blue-500/20';
                  }

                  return (
                    <tr key={c.id} className={`hover:bg-white/5 transition-colors ${alertClass}`}>
                      <td className="py-3.5 px-4">{c.date}</td>
                      <td className="py-3.5 px-4 font-mono">{c.account}</td>
                      <td className="py-3.5 px-4 font-bold">${c.amount.toLocaleString()}</td>
                      <td className="py-3.5 px-4">{c.requestor}</td>
                      <td className="py-3.5 px-4 font-semibold">{c.violation_type}</td>
                      <td className="py-3.5 px-4"><span className={badge}>{c.severity}</span></td>
                      <td className="py-3.5 px-4 font-medium">
                        {c.status === 'Blocked' ? (
                          <span className="text-red-400">🚨 HARD BLOCKED</span>
                        ) : (
                          <span className="text-yellow-400">⚠️ {c.status.toUpperCase()}</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'directory' && (
        <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6 overflow-hidden">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-1.5">
            <UserCheck size={18} className="text-indigo-400" />
            Active Board Approvals Registry
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">Officer Name</th>
                  <th className="py-3 px-4">Designation</th>
                  <th className="py-3 px-4">Signing Limit</th>
                  <th className="py-3 px-4">Mandate Category</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200">
                {signatories.map((s: any) => (
                  <tr key={s.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-white">{s.name}</td>
                    <td className="py-3.5 px-4 text-slate-300">{s.designation}</td>
                    <td className="py-3.5 px-4 font-bold text-indigo-400">${s.signing_limit.toLocaleString()}</td>
                    <td className="py-3.5 px-4 font-medium">{s.role}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-600/20 text-emerald-400 border border-emerald-500/20">
                        {s.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'register' && (
        <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6 max-w-xl">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <UserPlus size={18} className="text-indigo-400" />
            Enrol Corporate Signatory mandate
          </h3>
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Officer Full Name
              </label>
              <input
                type="text"
                value={sigName}
                onChange={(e) => setSigName(e.target.value)}
                placeholder="e.g. Marcus Vance"
                className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Designation / Corporate Title
              </label>
              <input
                type="text"
                value={sigDesig}
                onChange={(e) => setSigDesig(e.target.value)}
                placeholder="e.g. Chief Risk Officer"
                className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Signing Transaction Limit ($)
                </label>
                <input
                  type="number"
                  value={sigLimit}
                  onChange={(e) => setSigLimit(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Officer Role Class
                </label>
                <select
                  value={sigRole}
                  onChange={(e) => setSigRole(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                >
                  <option value="Group A">Group A (Executive)</option>
                  <option value="Group B">Group B (Manager)</option>
                  <option value="Group C">Group C (Associate)</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-indigo-500 to-violet-500 text-white font-semibold rounded-lg hover:shadow-glow hover:scale-[1.01] active:scale-[0.99] transition-all text-sm cursor-pointer"
            >
              Enrol Officer Mandate
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
