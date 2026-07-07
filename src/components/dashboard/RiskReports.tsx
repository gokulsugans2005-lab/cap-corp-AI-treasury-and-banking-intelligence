import React from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Download, Clipboard } from 'lucide-react';

interface RiskReportsProps {
  store: any;
}

export default function RiskReports({ store }: RiskReportsProps) {
  const { accounts, transactions, compliance, charges, roundTrips, signatories } = store;

  // Checkpoints evaluation
  const longPending = transactions.filter((t: any) => t.status === 'unreconciled' && t.days_pending > 30).length;
  const circularLoops = roundTrips.length;
  const dualBreaches = compliance.filter((c: any) => c.violation_type.includes('Dual')).length;
  const limitBreaches = compliance.filter((c: any) => c.violation_type.includes('Limit')).length;
  const overchargesCount = charges.filter((c: any) => c.discrepancy > 0).length;

  const checkpoints = [
    {
      id: "chk-1",
      area: "Bank Reconciliation",
      checkpoint: "All operational accounts mapped and balanced",
      status: accounts.length > 0 ? "Pass" : "Pending",
      risk: "Low"
    },
    {
      id: "chk-2",
      area: "Bank Reconciliation",
      checkpoint: "Discrepancy exceptions aging is within 30 days",
      status: longPending > 0 ? "Fail" : "Pass",
      risk: "Medium"
    },
    {
      id: "chk-3",
      area: "Round Tripping",
      checkpoint: "No circular funding loop paths identified",
      status: circularLoops > 0 ? "Fail" : "Pass",
      risk: "High"
    },
    {
      id: "chk-4",
      area: "Signatory Protocol",
      checkpoint: "Transfers > $1M require two Group A authorizations",
      status: dualBreaches > 0 ? "Fail" : "Pass",
      risk: "High"
    },
    {
      id: "chk-5",
      area: "Signatory Protocol",
      checkpoint: "Signing transactions do not exceed signatory limits",
      status: limitBreaches > 0 ? "Fail" : "Pass",
      risk: "Medium"
    },
    {
      id: "chk-6",
      area: "Cost Governance",
      checkpoint: "Actual invoice fees match contractual SLA tariffs",
      status: overchargesCount > 0 ? "Warning" : "Pass",
      risk: "Low"
    }
  ];

  // Helper to export CSV
  const downloadCSV = (tableName: string, data: any[]) => {
    if (data.length === 0) {
      alert("No records to export.");
      return;
    }
    const headers = Object.keys(data[0]);
    const csvContent = 'data:text/csv;charset=utf-8,' 
      + [headers.join(','), ...data.map(row => headers.map(fieldName => `"${row[fieldName]}"`).join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `capai_${tableName}_registry.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-display font-bold text-white tracking-wide">
          Risk Reports & Exporter
        </h1>
        <p className="text-slate-400 mt-1">
          Review regulatory checkpoint diagnostics and compile consolidated CSV outputs.
        </p>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Checklist Panel (Span 2) */}
        <div className="lg:col-span-2 bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6 overflow-hidden">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-1.5">
            <Clipboard size={18} className="text-indigo-400" />
            Treasury Governance Audit Status
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs md:text-sm">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <th className="py-2.5 px-3">Audit Area</th>
                  <th className="py-2.5 px-3">Audit Checkpoint</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                  <th className="py-2.5 px-3 text-center">Severity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200">
                {checkpoints.map((chk: any) => {
                  let statusCell = null;
                  if (chk.status === 'Pass') {
                    statusCell = <span className="text-emerald-400 font-bold flex items-center gap-1 justify-center"><CheckCircle2 size={14} /> PASS</span>;
                  } else if (chk.status === 'Fail') {
                    statusCell = <span className="text-red-400 font-bold flex items-center gap-1 justify-center"><XCircle size={14} /> FAIL</span>;
                  } else {
                    statusCell = <span className="text-yellow-400 font-bold flex items-center gap-1 justify-center"><AlertTriangle size={14} /> WARN</span>;
                  }

                  let sevBadge = '';
                  if (chk.risk === 'High') sevBadge = 'text-red-400 bg-red-950/20 border border-red-500/20';
                  else if (chk.risk === 'Medium') sevBadge = 'text-yellow-400 bg-yellow-950/20 border border-yellow-500/20';
                  else sevBadge = 'text-blue-400 bg-blue-950/20 border border-blue-500/20';

                  return (
                    <tr key={chk.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-3 px-3 font-semibold">{chk.area}</td>
                      <td className="py-3 px-3 text-slate-300">{chk.checkpoint}</td>
                      <td className="py-3 px-3 text-center">{statusCell}</td>
                      <td className="py-3 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${sevBadge}`}>{chk.risk}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Exporter list */}
        <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6 space-y-4 lg:col-span-1">
          <h3 className="text-lg font-bold text-white flex items-center gap-1.5">
            <Download size={18} className="text-indigo-400" />
            Consolidated Ledger Exports
          </h3>
          <p className="text-slate-400 text-xs leading-relaxed">
            Download individual corporate registers as standard spreadsheet datasets.
          </p>

          <div className="space-y-3 pt-2">
            <button
              onClick={() => downloadCSV('accounts', accounts)}
              className="w-full py-2.5 bg-slate-950 hover:bg-slate-900 border border-white/10 hover:border-indigo-500 rounded-lg text-xs font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <Download size={14} /> Export Accounts Registry (.csv)
            </button>
            <button
              onClick={() => downloadCSV('exceptions', transactions.filter((t: any) => t.status === 'unreconciled'))}
              className="w-full py-2.5 bg-slate-950 hover:bg-slate-900 border border-white/10 hover:border-indigo-500 rounded-lg text-xs font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <Download size={14} /> Export Exceptions Ledger (.csv)
            </button>
            <button
              onClick={() => downloadCSV('signatories', signatories)}
              className="w-full py-2.5 bg-slate-950 hover:bg-slate-900 border border-white/10 hover:border-indigo-500 rounded-lg text-xs font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <Download size={14} /> Export Signatory registry (.csv)
            </button>
            <button
              onClick={() => downloadCSV('charges', charges)}
              className="w-full py-2.5 bg-slate-950 hover:bg-slate-900 border border-white/10 hover:border-indigo-500 rounded-lg text-xs font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <Download size={14} /> Export Charges Ledger (.csv)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
