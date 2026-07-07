import React, { useState } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle, Download } from 'lucide-react';
import { initialAccounts, initialTransactions } from './mockData';

interface DataUploadProps {
  store: any;
}

export default function DataUpload({ store }: DataUploadProps) {
  const { setAccounts, setTransactions, setSignatories, setCharges } = store;

  const [targetTable, setTargetTable] = useState('transactions');
  const [dragActive, setDragActive] = useState(false);
  const [fileStats, setFileStats] = useState<any>(null);
  const [parsedData, setParsedData] = useState<any[]>([]);
  const [isSynced, setIsSynced] = useState(false);

  // Client-side CSV Parser
  const parseCSV = (text: string) => {
    const lines = text.split('\n').map(line => line.trim()).filter(line => line !== '');
    if (lines.length === 0) return [];

    const headers = lines[0].split(',').map(h => h.replace(/["']/g, '').trim());
    const data = [];

    for (let i = 1; i < lines.length; i++) {
      const currentline = lines[i].split(',').map(val => val.replace(/["']/g, '').trim());
      if (currentline.length === headers.length) {
        const obj: any = {};
        for (let j = 0; j < headers.length; j++) {
          const val = currentline[j];
          // Try to convert to number if numeric
          obj[headers[j]] = isNaN(Number(val)) ? val : Number(val);
        }
        data.push(obj);
      }
    }
    return data;
  };

  const handleFiles = (files: FileList) => {
    if (files.length === 0) return;
    const file = files[0];
    
    const reader = new FileReader();
    reader.onload = (e: any) => {
      const text = e.target.result;
      try {
        const data = parseCSV(text);
        if (data.length === 0) {
          alert("The CSV file could not be parsed or is empty.");
          return;
        }

        // Calculate quality stats
        const rows = data.length;
        const cols = Object.keys(data[0]).length;
        
        let missing = 0;
        data.forEach(row => {
          Object.values(row).forEach(val => {
            if (val === undefined || val === null || val === '') missing++;
          });
        });

        // Duplicates check
        const stringifiedRows = data.map(r => JSON.stringify(r));
        const uniqueRows = new Set(stringifiedRows);
        const duplicates = stringifiedRows.length - uniqueRows.size;

        const totalCells = rows * cols;
        const penalty = missing + (duplicates * 5);
        const score = Math.max(0, 100 - Math.round((penalty / (totalCells + 1)) * 100));

        setParsedData(data);
        setFileStats({
          fileName: file.name,
          rows,
          cols,
          missing,
          duplicates,
          score
        });
        setIsSynced(false);
      } catch (err) {
        alert("Error parsing CSV file: " + err);
      }
    };
    reader.readAsText(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const handleSync = () => {
    if (parsedData.length === 0) return;

    if (targetTable === 'transactions') {
      setTransactions(parsedData);
    } else if (targetTable === 'accounts') {
      setAccounts(parsedData);
    }

    setIsSynced(true);
    alert(`Successfully synced ${parsedData.length} records into '${targetTable}' register database!`);
  };

  // Download Sample Templates helper
  const downloadTemplate = (type: 'accounts' | 'transactions') => {
    const data = type === 'accounts' ? initialAccounts : initialTransactions;
    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(','),
      ...data.map(row => headers.map(fieldName => JSON.stringify((row as any)[fieldName])).join(','))
    ];
    
    const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `sample_${type}_template.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-display font-bold text-white tracking-wide">
          Data Upload Center
        </h1>
        <p className="text-slate-400 mt-1">
          Import and validate corporate bank transactions, signatories, and fee schedules.
        </p>
      </div>

      <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6 space-y-6">
        <div className="max-w-md">
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Select Target Dataset Register:
          </label>
          <select
            value={targetTable}
            onChange={(e) => setTargetTable(e.target.value)}
            className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
          >
            <option value="transactions">Bank Transactions Ledger (transactions)</option>
            <option value="accounts">Bank Accounts Registry (accounts)</option>
            <option value="signatories">Corporate Signatory Registry (signatories)</option>
            <option value="charges">Bank Fee Tariff Invoices (charges)</option>
          </select>
        </div>

        {/* Drag & Drop File Zone */}
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl py-12 px-6 text-center transition-colors relative cursor-pointer ${dragActive ? 'border-indigo-500 bg-indigo-500/5' : 'border-white/10 bg-slate-950/20 hover:border-indigo-500/50'}`}
        >
          <input
            type="file"
            id="file-upload-input"
            accept=".csv"
            onChange={handleFileInput}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <Upload size={40} className="mx-auto text-slate-500 mb-4 animate-bounce" />
          <p className="text-white font-medium text-sm">
            Drag and drop your transaction CSV file here, or <span className="text-indigo-400 underline">browse</span>
          </p>
          <p className="text-slate-500 text-xs mt-1">Supports standard comma-separated spreadsheets (.csv)</p>
        </div>

        {/* Quality stats cards */}
        {fileStats && (
          <div className="space-y-4 animate-fadeIn">
            <h3 className="text-lg font-bold text-white flex items-center gap-1.5">
              <FileText size={18} className="text-indigo-400" />
              File Quality Statistics: `{fileStats.fileName}`
            </h3>
            
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="bg-slate-950 border border-white/5 rounded-lg p-3">
                <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider block">Rows</span>
                <span className="text-white text-lg font-bold">{fileStats.rows}</span>
              </div>
              <div className="bg-slate-950 border border-white/5 rounded-lg p-3">
                <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider block">Columns</span>
                <span className="text-white text-lg font-bold">{fileStats.cols}</span>
              </div>
              <div className="bg-slate-950 border border-white/5 rounded-lg p-3">
                <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider block">Missing Fields</span>
                <span className={`text-lg font-bold ${fileStats.missing > 0 ? 'text-yellow-400' : 'text-emerald-400'}`}>{fileStats.missing}</span>
              </div>
              <div className="bg-slate-950 border border-white/5 rounded-lg p-3">
                <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider block">Duplicate Rows</span>
                <span className={`text-lg font-bold ${fileStats.duplicates > 0 ? 'text-red-400' : 'text-emerald-400'}`}>{fileStats.duplicates}</span>
              </div>
              <div className="bg-slate-950 border border-white/5 rounded-lg p-3">
                <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider block">Data Quality Score</span>
                <span className={`text-lg font-bold ${fileStats.score >= 90 ? 'text-emerald-400' : fileStats.score >= 70 ? 'text-yellow-400' : 'text-red-400'}`}>{fileStats.score}%</span>
              </div>
            </div>

            <div className="flex items-center gap-4 pt-2">
              <button
                onClick={handleSync}
                disabled={isSynced}
                className="px-6 py-2.5 bg-gradient-to-r from-indigo-500 to-violet-500 text-white font-semibold rounded-lg hover:shadow-glow hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:hover:shadow-none disabled:hover:scale-100 transition-all text-xs cursor-pointer flex items-center gap-1.5"
              >
                <CheckCircle size={14} />
                <span>{isSynced ? 'Synced & Integrated' : 'Sync to Database Registers'}</span>
              </button>
            </div>
            
            {/* Table Preview */}
            <div className="border border-white/5 rounded-lg overflow-hidden bg-slate-950/40">
              <div className="px-4 py-2.5 border-b border-white/5 bg-slate-950 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Upload File Ledger Preview (First 5 Rows)
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400 font-bold uppercase tracking-wider">
                      {Object.keys(parsedData[0] || {}).map(key => (
                        <th key={key} className="py-2.5 px-4">{key}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-slate-200">
                    {parsedData.slice(0, 5).map((row, idx) => (
                      <tr key={idx} className="hover:bg-white/5 transition-colors">
                        {Object.values(row).map((val: any, cellIdx) => (
                          <td key={cellIdx} className="py-2.5 px-4 font-mono">{val?.toString() || ''}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Templates Downloader */}
      <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6 space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-1.5">
          <Download size={18} className="text-indigo-400" />
          Download Sample Templates
        </h3>
        <p className="text-slate-400 text-xs leading-relaxed max-w-xl">
          Use the template builders below to download sample data sheets formatted correctly to import directly into the rules engine database.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => downloadTemplate('accounts')}
            className="py-3 bg-slate-950 border border-white/10 hover:border-indigo-500 rounded-lg text-xs font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center justify-center gap-2"
          >
            <Download size={14} /> Download Sample Bank Accounts Registry Template (CSV)
          </button>
          <button
            onClick={() => downloadTemplate('transactions')}
            className="py-3 bg-slate-950 border border-white/10 hover:border-indigo-500 rounded-lg text-xs font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center justify-center gap-2"
          >
            <Download size={14} /> Download Sample Transactions Ledger Template (CSV)
          </button>
        </div>
      </div>
    </div>
  );
}
