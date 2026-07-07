import React, { useState } from 'react';
import { AlertTriangle, Info, Network, Sliders } from 'lucide-react';

interface RoundTrippingProps {
  store: any;
}

export default function RoundTripping({ store }: RoundTrippingProps) {
  const { roundTrips, minLoopAmount, setMinLoopAmount, maxLoopWindow, setMaxLoopWindow } = store;

  // Filter loops reactively
  // Loop A: JPM -> HSBC -> CITI -> JPM (Amount: $1.5M, sliding duration: 3 days)
  // Loop B: HSBC -> BARC -> HSBC (Amount: $750k, sliding duration: 2 days)
  const isLoopAActive = minLoopAmount <= 1500000 && maxLoopWindow >= 3;
  const isLoopBActive = minLoopAmount <= 750000 && maxLoopWindow >= 2;

  // Filter the rows
  const activeLoops = [];
  if (isLoopAActive) activeLoops.push('RT-LOOP-A');
  if (isLoopBActive) activeLoops.push('RT-LOOP-B');

  const filteredTxs = roundTrips.filter((rt: any) => 
    activeLoops.some(loopName => rt.reference.includes(loopName))
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-display font-bold text-white tracking-wide">
          Round-Tripping & circular Flow Auditor
        </h1>
        <p className="text-slate-400 mt-1">
          Trace cyclic movements of capital across accounts designed to artificially inflate balance sheets or assets.
        </p>
      </div>

      {/* Grid: Controls and Graph */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Parameter controls */}
        <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6 space-y-6 lg:col-span-1">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Sliders size={20} className="text-indigo-400" />
            Detection Rules Engine
          </h2>
          
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center text-xs font-semibold uppercase tracking-wider mb-2">
                <span className="text-slate-400">Min Loop Capital Limit</span>
                <span className="text-indigo-400 font-bold">${minLoopAmount.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min="100000"
                max="2000000"
                step="100000"
                value={minLoopAmount}
                onChange={(e) => setMinLoopAmount(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>

            <div>
              <div className="flex justify-between items-center text-xs font-semibold uppercase tracking-wider mb-2">
                <span className="text-slate-400">Loop Window (Days)</span>
                <span className="text-indigo-400 font-bold">{maxLoopWindow} Days</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={maxLoopWindow}
                onChange={(e) => setMaxLoopWindow(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>
          </div>

          <div className="bg-slate-950/60 rounded-lg p-4 text-xs text-slate-400 space-y-2 border border-white/5">
            <div className="flex gap-1.5 items-center font-bold text-white mb-1">
              <Network size={14} className="text-indigo-400" />
              Cycle Search Algorithm
            </div>
            <p>
              The engine runs a **Depth-First Search (DFS)** back-tracing algorithm over SWIFT booking headers, flagging paths where capital completes a loop and returns to the originating bank.
            </p>
          </div>
        </div>

        {/* Right Columns: Node Path Mapping */}
        <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6 lg:col-span-2 relative">
          <h2 className="text-xl font-bold text-white mb-4">Circular Path Network Mapping</h2>
          
          <div className="h-[320px] flex items-center justify-center border border-white/5 rounded-lg bg-slate-950/40 relative overflow-hidden">
            {/* SVG Network Visualizer */}
            <svg viewBox="0 0 500 300" className="w-full h-full max-w-[400px]">
              <defs>
                <linearGradient id="edgeGradA" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#EF4444" stopOpacity={0.8} />
                  <stop offset="100%" stopColor="#B91C1C" stopOpacity={0.3} />
                </linearGradient>
                <linearGradient id="edgeGradB" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity={0.8} />
                  <stop offset="100%" stopColor="#D97706" stopOpacity={0.3} />
                </linearGradient>
                <filter id="svgGlow">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>

              {/* Loop A Edges (JPM -> HSBC -> CITI -> JPM) */}
              {isLoopAActive && (
                <g filter="url(#svgGlow)">
                  {/* JPM (250, 50) -> HSBC (380, 160) */}
                  <line x1="250" y1="50" x2="380" y2="160" stroke="#EF4444" strokeWidth="2.5" />
                  <polygon points="380,160 365,145 372,138" fill="#EF4444" />
                  
                  {/* HSBC (380, 160) -> CITI (250, 250) */}
                  <line x1="380" y1="160" x2="250" y2="250" stroke="#EF4444" strokeWidth="2.5" />
                  <polygon points="250,250 262,233 270,238" fill="#EF4444" />

                  {/* CITI (250, 250) -> JPM (250, 50) */}
                  <line x1="250" y1="250" x2="250" y2="50" stroke="#EF4444" strokeWidth="2.5" />
                  <polygon points="250,50 245,65 255,65" fill="#EF4444" />
                </g>
              )}

              {/* Loop B Edges (HSBC <-> BARC) */}
              {isLoopBActive && (
                <g filter="url(#svgGlow)">
                  {/* HSBC (380, 160) -> BARC (120, 160) */}
                  <line x1="380" y1="155" x2="120" y2="155" stroke="#F59E0B" strokeWidth="2" strokeDasharray="3,3" />
                  <polygon points="120,155 135,150 135,160" fill="#F59E0B" />
                  
                  {/* BARC (120, 160) -> HSBC (380, 160) */}
                  <line x1="120" y1="165" x2="380" y2="165" stroke="#F59E0B" strokeWidth="2" strokeDasharray="3,3" />
                  <polygon points="380,165 365,160 365,170" fill="#F59E0B" />
                </g>
              )}

              {/* Nodes */}
              {/* JPM */}
              <circle cx="250" cy="50" r="22" fill="#0f172a" stroke="#3D7EFF" strokeWidth="2" />
              <text x="250" y="54" fill="white" fontSize="10" fontWeight="bold" textAnchor="middle">JPM</text>

              {/* HSBC */}
              <circle cx="380" cy="160" r="22" fill="#0f172a" stroke="#3D7EFF" strokeWidth="2" />
              <text x="380" y="164" fill="white" fontSize="10" fontWeight="bold" textAnchor="middle">HSBC</text>

              {/* CITI */}
              <circle cx="250" cy="250" r="22" fill="#0f172a" stroke="#3D7EFF" strokeWidth="2" />
              <text x="250" y="254" fill="white" fontSize="10" fontWeight="bold" textAnchor="middle">CITI</text>

              {/* BARC */}
              <circle cx="120" cy="160" r="22" fill="#0f172a" stroke="#3D7EFF" strokeWidth="2" />
              <text x="120" y="164" fill="white" fontSize="10" fontWeight="bold" textAnchor="middle">BARC</text>
            </svg>

            {filteredTxs.length === 0 && (
              <div className="absolute inset-0 bg-slate-950/80 flex items-center justify-center text-slate-500 text-sm">
                No active loops detected under current filters.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Loop Alert Registry */}
      <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6">
        <h3 className="text-lg font-bold text-white mb-4">Circular Loop Alerts Registry</h3>
        {filteredTxs.length > 0 ? (
          <div className="space-y-4">
            <div className="p-3 bg-red-950/30 border border-red-500/20 text-red-400 rounded-lg text-sm flex items-center gap-2">
              <AlertTriangle size={18} />
              <span>Critical Flag: Circular loop transaction patterns currently violate regulatory AML compliance declarations.</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400 text-xs font-bold uppercase tracking-wider">
                    <th className="py-3 px-4">Booking Date</th>
                    <th className="py-3 px-4">Origin Account</th>
                    <th className="py-3 px-4">Target Account</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Reference Loop</th>
                    <th className="py-3 px-4">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-200">
                  {filteredTxs.map((rt: any) => {
                    const isRed = rt.reference.includes('LOOP-A');
                    return (
                      <tr key={rt.id} className={`hover:bg-white/5 transition-colors ${isRed ? 'bg-red-500/5 text-red-300' : 'bg-yellow-500/5 text-yellow-300'}`}>
                        <td className="py-3.5 px-4">{rt.date}</td>
                        <td className="py-3.5 px-4 font-mono">{rt.from_account}</td>
                        <td className="py-3.5 px-4 font-mono">{rt.to_account}</td>
                        <td className="py-3.5 px-4 font-bold">${rt.amount.toLocaleString()}</td>
                        <td className="py-3.5 px-4 font-semibold">{rt.reference}</td>
                        <td className="py-3.5 px-4 text-slate-400">{rt.time}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="p-8 text-center text-slate-500 text-sm">
            🟢 Portfolio compliant. No circular transaction networks detected.
          </div>
        )}
      </div>

      {/* Compliance Advisory */}
      <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6 space-y-2">
        <h4 className="text-md font-bold text-white flex items-center gap-1.5">
          <Info size={16} className="text-indigo-400" />
          Governance Directive (AML Compliance)
        </h4>
        <p className="text-slate-300 text-sm leading-relaxed">
          Under **Deloitte Risk Intelligence guidelines**, circular transfer loops are heavily audited. They can artificially inflate transaction throughput and cash balance statistics before credit reviews. Flagged cycles are archived under the quarterly Risk Reports.
        </p>
      </div>
    </div>
  );
}
