import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { AlertCircle, Download, FileText, Landmark } from 'lucide-react';

interface BankChargesProps {
  store: any;
}

export default function BankCharges({ store }: BankChargesProps) {
  const { charges } = store;

  // Calculations
  const totalChecked = charges.length;
  const totalBilled = charges.reduce((acc: number, val: any) => acc + val.actual_charge, 0);
  const totalLeakage = charges
    .filter((c: any) => c.discrepancy > 0)
    .reduce((acc: number, val: any) => acc + val.discrepancy, 0);
  const activeDisputes = charges.filter((c: any) => c.status === 'Disputed').length;

  // Chart data: Leakage by Bank
  const leakageMap: { [key: string]: number } = {};
  charges.forEach((c: any) => {
    if (c.discrepancy > 0) {
      leakageMap[c.bank_name] = (leakageMap[c.bank_name] || 0) + c.discrepancy;
    }
  });
  const chartData = Object.keys(leakageMap).map(key => ({
    bank: key,
    leakage: leakageMap[key]
  })).sort((a, b) => b.leakage - a.leakage);

  const COLORS = ['#1F3FBF', '#3D7EFF', '#84ADFF', '#DDF4FF'];

  // Table filtering
  const disputesList = charges.filter((c: any) => c.discrepancy > 0);

  // Client-side CSV Exporter
  const handleExportCSV = () => {
    const headers = ['Date', 'Bank', 'Description', 'Expected Charge ($)', 'Actual Charge ($)', 'Discrepancy ($)', 'Status'];
    const rows = disputesList.map((c: any) => [
      c.date,
      c.bank_name,
      c.description,
      c.expected_charge,
      c.actual_charge,
      c.discrepancy,
      c.status
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'capai_bank_charge_disputes.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-display font-bold text-white tracking-wide">
          Bank Charges Verification
        </h1>
        <p className="text-slate-400 mt-1">
          Audit billed transaction fees against contractual tariff rates to recover overcharges.
        </p>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/50 border border-white/10 rounded-xl p-4">
          <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Fee Invoices Audited</div>
          <div className="text-xl font-bold text-white">{totalChecked}</div>
        </div>
        <div className="bg-slate-900/50 border border-white/10 rounded-xl p-4">
          <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Total Fees Billed</div>
          <div className="text-xl font-bold text-white">${totalBilled.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
        </div>
        <div className="bg-slate-900/50 border border-white/10 rounded-xl p-4">
          <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Audited Fee Leakage</div>
          <div className="text-xl font-bold text-red-400">${totalLeakage.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
        </div>
        <div className="bg-slate-900/50 border border-white/10 rounded-xl p-4">
          <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Active Claims disputes</div>
          <div className="text-xl font-bold text-yellow-400">{activeDisputes}</div>
        </div>
      </div>

      {/* Grid: Charts and Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recharts leakage bar chart */}
        <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6">
          <h3 className="text-lg font-bold text-white mb-4">Contractual Leakages by Institution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="bank" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} label={{ value: 'Leakage ($)', angle: -90, position: 'insideLeft', fill: '#64748b' }} />
                <Tooltip
                  formatter={(value: any) => [`$${value.toFixed(2)}`, 'Leakage']}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }}
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                />
                <Bar dataKey="leakage" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Disputes Ledger table */}
        <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6 flex flex-col h-full justify-between">
          <div>
            <h3 className="text-lg font-bold text-white mb-4">Audited Discrepancy Claims</h3>
            {disputesList.length > 0 ? (
              <div className="overflow-x-auto max-h-[190px]">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400 font-bold uppercase tracking-wider pb-2">
                      <th className="py-2 px-3">Date</th>
                      <th className="py-2 px-3">Bank</th>
                      <th className="py-2 px-3">Fee Item</th>
                      <th className="py-2 px-3">SLA Fee</th>
                      <th className="py-2 px-3">Actual Fee</th>
                      <th className="py-2 px-3 text-red-400">Overcharge</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-slate-200">
                    {disputesList.map((c: any) => (
                      <tr key={c.id} className="hover:bg-white/5 transition-colors">
                        <td className="py-2 px-3">{c.date}</td>
                        <td className="py-2 px-3">{c.bank_name}</td>
                        <td className="py-2 px-3 font-medium">{c.description}</td>
                        <td className="py-2 px-3">${c.expected_charge.toFixed(2)}</td>
                        <td className="py-2 px-3 font-semibold">${c.actual_charge.toFixed(2)}</td>
                        <td className="py-2 px-3 font-bold text-red-400">${c.discrepancy.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-slate-500 text-sm py-8 text-center">
                🟢 Contract compliance is 100%. No overcharges detected.
              </div>
            )}
          </div>

          {disputesList.length > 0 && (
            <button
              onClick={handleExportCSV}
              className="mt-4 w-full py-2.5 bg-gradient-to-r from-indigo-500 to-violet-500 text-white font-semibold rounded-lg hover:shadow-glow hover:scale-[1.01] active:scale-[0.99] transition-all text-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download size={14} /> Download Refund Claims sheet (CSV)
            </button>
          )}
        </div>
      </div>

      {/* Tariff Rules */}
      <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6 space-y-3">
        <h4 className="text-md font-bold text-white flex items-center gap-1.5">
          <Landmark size={16} className="text-indigo-400" />
          Standard Contractual Tariff Master SLA
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 text-xs text-slate-400">
          <div className="border border-white/5 rounded-lg p-3 bg-slate-950/40">
            <span className="text-white block font-bold mb-1">JPMorgan Chase</span>
            Outward: $20.00 <br /> Inward: $10.00 <br /> FX conversion: 0.10%
          </div>
          <div className="border border-white/5 rounded-lg p-3 bg-slate-950/40">
            <span className="text-white block font-bold mb-1">HSBC UK</span>
            Outward: $22.00 <br /> Inward: $12.00 <br /> FX conversion: 0.15%
          </div>
          <div className="border border-white/5 rounded-lg p-3 bg-slate-950/40">
            <span className="text-white block font-bold mb-1">Citibank</span>
            Outward: $18.00 <br /> Inward: $8.00 <br /> FX conversion: 0.08%
          </div>
          <div className="border border-white/5 rounded-lg p-3 bg-slate-950/40">
            <span className="text-white block font-bold mb-1">Barclays</span>
            Outward: $25.00 <br /> Inward: $15.00 <br /> FX conversion: 0.20%
          </div>
          <div className="border border-white/5 rounded-lg p-3 bg-slate-950/40">
            <span className="text-white block font-bold mb-1">Standard Chartered</span>
            Outward: $20.00 <br /> Inward: $10.00 <br /> FX conversion: 0.12%
          </div>
        </div>
      </div>
    </div>
  );
}
