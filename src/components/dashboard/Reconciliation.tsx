import React, { useState } from 'react';
import { CheckCircle, AlertTriangle, HelpCircle, Activity } from 'lucide-react';

interface ReconciliationProps {
  store: any;
}

export default function Reconciliation({ store }: ReconciliationProps) {
  const { transactions, setTransactions } = store;

  // Filter matched vs unmatched
  const matchedTx = transactions.filter((t: any) => t.status === 'matched');
  const unmatchedTx = transactions.filter((t: any) => t.status === 'unreconciled');

  const totalCount = transactions.length;
  const matchedCount = matchedTx.length;
  const unmatchedCount = unmatchedTx.length;
  const matchRate = totalCount > 0 ? (matchedCount / totalCount) * 100 : 0;

  // Split exceptions to simulate General Ledger vs Bank Statement
  // Even index IDs -> GL, Odd index IDs -> Bank Statement
  const glExceptions = unmatchedTx.filter((t: any, idx: number) => idx % 2 === 0);
  const bsExceptions = unmatchedTx.filter((t: any, idx: number) => idx % 2 !== 0);

  // Selection states
  const [selectedGlId, setSelectedGlId] = useState('');
  const [selectedBsId, setSelectedBsId] = useState('');
  const [justification, setJustification] = useState('');
  const [activeTab, setActiveTab] = useState('match'); // match or aging

  const glRecord = glExceptions.find((t: any) => t.id === selectedGlId);
  const bsRecord = bsExceptions.find((t: any) => t.id === selectedBsId);

  // Variance check
  const amountDiff = glRecord && bsRecord ? Math.abs(glRecord.amount - bsRecord.amount) : 0;

  const handleMatch = () => {
    if (!selectedGlId || !selectedBsId) return;

    // Update statuses
    const updated = transactions.map((t: any) => {
      if (t.id === selectedGlId || t.id === selectedBsId) {
        return { ...t, status: 'matched', days_pending: 0 };
      }
      return t;
    });

    setTransactions(updated);
    setSelectedGlId('');
    setSelectedBsId('');
    setJustification('');
    alert("Reconciliation completed successfully! Transactions matched.");
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-display font-bold text-white tracking-wide">
          Bank Reconciliation Workspace
        </h1>
        <p className="text-slate-400 mt-1">
          Perform manual reconciliation matching audits and track exception ledger aging profiles.
        </p>
      </div>

      {/* KPI Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/50 border border-white/10 rounded-xl p-4">
          <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Total Checked Transactions</div>
          <div className="text-xl font-bold text-white">{totalCount}</div>
        </div>
        <div className="bg-slate-900/50 border border-white/10 rounded-xl p-4">
          <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Matched Transactions</div>
          <div className="text-xl font-bold text-emerald-400">{matchedCount}</div>
        </div>
        <div className="bg-slate-900/50 border border-white/10 rounded-xl p-4">
          <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Unreconciled Exceptions</div>
          <div className="text-xl font-bold text-red-400">{unmatchedCount}</div>
        </div>
        <div className="bg-slate-900/50 border border-white/10 rounded-xl p-4">
          <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Matching Rate</div>
          <div className="text-xl font-bold text-indigo-400">{matchRate.toFixed(1)}%</div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-slate-950 border border-white/10 rounded-lg p-4 flex items-center justify-between gap-4">
        <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider min-w-[120px]">
          Matching Progress
        </span>
        <div className="w-full bg-slate-900 rounded-full h-3 overflow-hidden border border-white/5">
          <div
            className="bg-gradient-to-r from-indigo-500 to-violet-500 h-full transition-all duration-500"
            style={{ width: `${matchRate}%` }}
          />
        </div>
        <span className="text-white text-sm font-semibold">{matchRate.toFixed(1)}%</span>
      </div>

      {/* Navigation tabs inside module */}
      <div className="flex border-b border-white/10">
        <button
          onClick={() => setActiveTab('match')}
          className={`px-4 py-2 font-semibold text-sm border-b-2 cursor-pointer transition-colors ${activeTab === 'match' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
        >
          🧩 Manual Match Workspace
        </button>
        <button
          onClick={() => setActiveTab('aging')}
          className={`px-4 py-2 font-semibold text-sm border-b-2 cursor-pointer transition-colors ${activeTab === 'aging' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
        >
          ⏳ Exception Aging Ledger
        </button>
      </div>

      {activeTab === 'match' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* General Ledger Workspace (Left) */}
          <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">General Ledger Unmatched</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Select Ledger Entry:
              </label>
              <select
                value={selectedGlId}
                onChange={(e) => setSelectedGlId(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
              >
                <option value="">-- Choose GL entry --</option>
                {glExceptions.map((t: any) => (
                  <option key={t.id} value={t.id}>
                    {t.booking_date} | {t.bank_name} | ${t.amount.toLocaleString()} | {t.description}
                  </option>
                ))}
              </select>
            </div>

            {glRecord ? (
              <div className="bg-slate-950/60 border border-white/5 rounded-lg p-4 font-mono text-xs text-slate-300 space-y-1">
                <div className="text-slate-400 uppercase text-[10px] font-semibold tracking-wider">GL Entry details</div>
                <div className="text-sm font-bold text-white mt-1">{glRecord.description}</div>
                <div>Bank: {glRecord.bank_name}</div>
                <div>Date: {glRecord.booking_date}</div>
                <div>Amount: <span className="text-indigo-400">${glRecord.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span></div>
                <div>Reference: {glRecord.reference_number}</div>
              </div>
            ) : (
              <div className="bg-slate-950/20 border border-dashed border-white/10 rounded-lg py-8 text-center text-slate-500 text-xs">
                Select a ledger entry above to preview details.
              </div>
            )}
          </div>

          {/* Bank Statement Workspace (Right) */}
          <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Bank Statement Unmatched</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Select Bank Statement Entry:
              </label>
              <select
                value={selectedBsId}
                onChange={(e) => setSelectedBsId(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
              >
                <option value="">-- Choose Bank entry --</option>
                {bsExceptions.map((t: any) => (
                  <option key={t.id} value={t.id}>
                    {t.booking_date} | {t.bank_name} | ${t.amount.toLocaleString()} | {t.description}
                  </option>
                ))}
              </select>
            </div>

            {bsRecord ? (
              <div className="bg-slate-950/60 border border-white/5 rounded-lg p-4 font-mono text-xs text-slate-300 space-y-1">
                <div className="text-slate-400 uppercase text-[10px] font-semibold tracking-wider">Bank Entry details</div>
                <div className="text-sm font-bold text-white mt-1">{bsRecord.description}</div>
                <div>Bank: {bsRecord.bank_name}</div>
                <div>Date: {bsRecord.booking_date}</div>
                <div>Amount: <span className="text-indigo-400">${bsRecord.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span></div>
                <div>Reference: {bsRecord.reference_number}</div>
              </div>
            ) : (
              <div className="bg-slate-950/20 border border-dashed border-white/10 rounded-lg py-8 text-center text-slate-500 text-xs">
                Select a bank statement entry above to preview details.
              </div>
            )}
          </div>

          {/* Audit Verification & Action Panel (Span 2) */}
          {glRecord && bsRecord && (
            <div className="lg:col-span-2 bg-slate-900/50 rounded-xl border border-white/10 p-6 space-y-4">
              <h4 className="text-md font-bold text-white flex items-center gap-1.5">
                <Activity size={18} className="text-indigo-400" />
                Matching Compliance Auditor
              </h4>
              
              {amountDiff === 0 ? (
                <div className="p-3.5 bg-emerald-600/10 border border-emerald-500/25 rounded-lg text-emerald-400 text-sm flex items-center gap-2">
                  <CheckCircle size={18} />
                  <span>Amount Match Verified! Ledger and Bank figures reconcile perfectly (Variance: $0.00).</span>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-3.5 bg-yellow-600/10 border border-yellow-500/25 rounded-lg text-yellow-400 text-sm flex items-center gap-2">
                    <AlertTriangle size={18} />
                    <span>Variance Mismatch Captured: Mismatch of ${amountDiff.toLocaleString(undefined, { minimumFractionDigits: 2 })} detected.</span>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Match Variance Justification (Required)
                    </label>
                    <textarea
                      value={justification}
                      onChange={(e) => setJustification(e.target.value)}
                      placeholder="e.g. Accounted for bank exchange conversion spreads or wire transfer charges..."
                      className="w-full bg-slate-950 border border-white/10 rounded-lg p-3 text-white text-xs placeholder-slate-600 focus:outline-none focus:border-indigo-500 h-20"
                    />
                  </div>
                </div>
              )}

              <button
                onClick={handleMatch}
                disabled={amountDiff > 0 && !justification.trim()}
                className="w-full py-3 bg-gradient-to-r from-indigo-500 to-violet-500 text-white font-semibold rounded-lg hover:shadow-glow hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:hover:shadow-none disabled:hover:scale-100 transition-all text-sm cursor-pointer"
              >
                Reconcile & Match Transaction Pair
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6 overflow-hidden">
          <h3 className="text-lg font-bold text-white mb-4">Exceptions Aging Register</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">Days Pending</th>
                  <th className="py-3 px-4">Bank</th>
                  <th className="py-3 px-4">Account Number</th>
                  <th className="py-3 px-4">Booking Date</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Reference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200">
                {unmatchedTx.map((t: any) => {
                  let alertClass = '';
                  if (t.days_pending > 60) alertClass = 'bg-red-500/10 text-red-400 font-bold';
                  else if (t.days_pending > 30) alertClass = 'bg-yellow-500/10 text-yellow-400';
                  
                  return (
                    <tr key={t.id} className={`hover:bg-white/5 transition-colors ${alertClass}`}>
                      <td className="py-3.5 px-4 font-semibold">{t.days_pending} Days</td>
                      <td className="py-3.5 px-4">{t.bank_name}</td>
                      <td className="py-3.5 px-4 font-mono">{t.account_number}</td>
                      <td className="py-3.5 px-4">{t.booking_date}</td>
                      <td className="py-3.5 px-4 font-medium">{t.description}</td>
                      <td className="py-3.5 px-4 font-bold text-indigo-400">${t.amount.toLocaleString()}</td>
                      <td className="py-3.5 px-4 font-mono">{t.reference_number}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
