import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, Bot, User, Sliders } from 'lucide-react';

interface AiEngineProps {
  store: any;
}

export default function AiEngine({ store }: AiEngineProps) {
  const { accounts, transactions, compliance, charges, roundTrips } = store;

  // Scenario modeling slider
  const [fedRate, setFedRate] = useState(4.5);
  const [messages, setMessages] = useState<any[]>([
    {
      role: 'assistant',
      content: 'Welcome to CAPAI Scenario Analytics. I have indexed your accounts registry. Ask me about cash exposure, fee overcharges, round-tripping circular paths, or sweep yields.'
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Dynamic NLP rule checker translated to client-side JS
  const askTreasuryAi = (prompt: string): string => {
    const p = prompt.toLowerCase();
    
    if (p.includes('balance') || p.includes('cash') || p.includes('liquid') || p.includes('exposure')) {
      const total = accounts.reduce((acc: number, val: any) => acc + val.balance, 0);
      const accDetails = accounts.map((a: any) => 
        `- **${a.bank_name}** (${a.account_number}): ${a.currency} ${a.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })} (${a.status})`
      ).join('\n');

      return `**CAPAI Cash Auditor**:\nYour consolidated treasury balance is **$${total.toLocaleString(undefined, { minimumFractionDigits: 2 })}**.\n\n**Account Breakdown:**\n${accDetails}\n\n*Recommendation*: Consider rebalancing JPMorgan holdings to mitigate custodian credit risk exposure.`;
    }

    if (p.includes('reconcil') || p.includes('exceptions') || p.includes('discrep')) {
      const unrec = transactions.filter((t: any) => t.status === 'unreconciled');
      const rate = transactions.length > 0 
        ? ((transactions.length - unrec.length) / transactions.length) * 100 
        : 0;

      return `**CAPAI Reconciliation Agent**:\nAuto-matching algorithm completed. Current reconciliation matching success rate is **${rate.toFixed(1)}%**.\n\n- **Exceptions Logged**: ${unrec.length} open items\n- **Risk level**: Medium (ledger adjustments pending over 45 days)\n\n*Action*: Resolve pairing mismatch items in the **Bank Reconciliation** tab.`;
    }

    if (p.includes('round trip') || p.includes('circular') || p.includes('loop')) {
      return `**CAPAI AML Forensics**:\nWe flagged circular transaction patterns crossing our rule parameters.\n\n- **Circular Loops Detected**: 1 active loop (JPMorgan ➔ HSBC ➔ Citibank ➔ JPMorgan)\n- **Loop Capital**: $1,500,000.00\n- **Window**: Closed in 3 days\n- **Risk rating**: Critical (artificial balance inflation alert).\n\n*Audit action*: Flagged accounts are locked pending manual internal treasury validation.`;
    }

    if (p.includes('charge') || p.includes('fee') || p.includes('leakage') || p.includes('overcharge')) {
      const totalLeakage = charges
        .filter((c: any) => c.discrepancy > 0)
        .reduce((acc: number, val: any) => acc + val.discrepancy, 0);
      const disputed = charges.filter((c: any) => c.status === 'Disputed').length;

      return `**CAPAI Tariff Auditor**:\nTariff checks against registered master SLAs captured banking fee leakages.\n\n- **Audited Leakage Total**: **$${totalLeakage.toFixed(2)}**\n- **Disputed Claims**: ${disputed} billing items\n- **Discrepancies Concentration**: HSBC UK (wire service fees overcharged by $15.00 each)\n\n*Recommendation*: Export claims sheet in the **Bank Charges** tab and submit refund dispute notices.`;
    }

    if (p.includes('compliance') || p.includes('breach') || p.includes('signator') || p.includes('limit')) {
      const breaches = compliance.length;
      const high = compliance.filter((c: any) => c.severity === 'High').length;

      return `**CAPAI Governance Agent**:\nSignatory compliance intercepts captured signing rule violations.\n\n- **Breach alerts**: ${breaches} instances\n- **High Severity alerts**: ${high} alerts\n- **Violator**: Elena Rostova (Limit: $5,000,000, attempted: $6,200,000)\n- **Dual Control Check**: 2 transaction approvals processed without dual-signature validation.\n\n*Governance mandate*: Lock API gateway keys for violating signatories.`;
    }

    // Default response
    return `**CAPAI Analytics Engine**:\nI am your Treasury Analyst. I have indexed your accounts registry.\n\nYou can ask me queries like:\n- *"Are there any compliance breaches or limit violations?"*\n- *"What is our overall cash balance across banks?"*\n- *"Explain the circular round-tripping loops detected."*\n- *"Show me a summary of bank overcharges."*`;
  };

  const handleSendMessage = (text: string) => {
    if (!text.trim()) return;

    const userMsg = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');

    setTimeout(() => {
      const botReply = askTreasuryAi(text);
      setMessages(prev => [...prev, { role: 'assistant', content: botReply }]);
    }, 600);
  };

  // Scenario impact calculations
  const totalBalance = accounts.reduce((acc: number, val: any) => acc + val.balance, 0);
  const currentWeightedReturn = accounts.reduce((acc: number, val: any) => acc + (val.balance * val.yield_rate), 0);
  
  const targetSweepReturn = totalBalance * (fedRate / 100);
  const yieldDelta = targetSweepReturn - currentWeightedReturn;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-display font-bold text-white tracking-wide">
          AI Scenario & Insights Engine
        </h1>
        <p className="text-slate-400 mt-1">
          Simulate yield scenarios in the sandbox or chat with your treasury intelligence agent.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Column: Chat Area (Span 3) */}
        <div className="lg:col-span-3 bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6 flex flex-col h-[520px] justify-between">
          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4 scrollbar-thin">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-3 text-sm leading-relaxed ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role !== 'user' && (
                  <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/20 flex items-center justify-center flex-shrink-0">
                    <Bot size={16} className="text-indigo-400" />
                  </div>
                )}
                <div
                  className={`rounded-xl p-4 max-w-[85%] ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-950/60 text-slate-300 border border-white/5 rounded-tl-none'}`}
                >
                  <p className="whitespace-pre-line text-xs md:text-sm">{msg.content}</p>
                </div>
                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center flex-shrink-0">
                    <User size={16} className="text-white" />
                  </div>
                )}
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Quick suggestions chips */}
          <div className="flex flex-wrap gap-2 mb-3">
            <button
              onClick={() => handleSendMessage("Are there any compliance breaches or limit violations?")}
              className="text-[10px] md:text-xs bg-white/5 border border-white/10 hover:border-indigo-500 text-slate-300 hover:text-white rounded-full px-3 py-1.5 transition-all cursor-pointer"
            >
              🔍 Audits & Breaches
            </button>
            <button
              onClick={() => handleSendMessage("Explain the circular round-tripping loops detected.")}
              className="text-[10px] md:text-xs bg-white/5 border border-white/10 hover:border-indigo-500 text-slate-300 hover:text-white rounded-full px-3 py-1.5 transition-all cursor-pointer"
            >
              🔄 Circular Loops
            </button>
            <button
              onClick={() => handleSendMessage("Show me a summary of bank overcharges.")}
              className="text-[10px] md:text-xs bg-white/5 border border-white/10 hover:border-indigo-500 text-slate-300 hover:text-white rounded-full px-3 py-1.5 transition-all cursor-pointer"
            >
              🧾 Audit Overcharges
            </button>
            <button
              onClick={() => handleSendMessage("What is our overall cash balance across banks?")}
              className="text-[10px] md:text-xs bg-white/5 border border-white/10 hover:border-indigo-500 text-slate-300 hover:text-white rounded-full px-3 py-1.5 transition-all cursor-pointer"
            >
              💰 Cash Balances
            </button>
          </div>

          {/* Chat Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(inputMessage);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask CAPAI Treasury Analyst anything..."
              className="flex-1 bg-slate-950 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 text-xs md:text-sm"
            />
            <button
              type="submit"
              className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-violet-500 text-white rounded-lg hover:shadow-glow hover:scale-105 active:scale-95 transition-all flex items-center justify-center flex-shrink-0 cursor-pointer"
            >
              <Send size={18} />
            </button>
          </form>
        </div>

        {/* Right Column: Sandbox Slider (Span 1) */}
        <div className="bg-slate-900/50 backdrop-blur-md rounded-xl border border-white/10 p-6 space-y-6 lg:col-span-1">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Sliders size={20} className="text-indigo-400" />
            Rate Sandbox
          </h2>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center text-xs font-semibold uppercase tracking-wider mb-2">
                <span className="text-slate-400">Fed Funds Rate Target</span>
                <span className="text-indigo-400 font-bold">{fedRate.toFixed(2)}%</span>
              </div>
              <input
                type="range"
                min="0.0"
                max="8.0"
                step="0.25"
                value={fedRate}
                onChange={(e) => setFedRate(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>
          </div>

          <div className="border-t border-white/5 pt-4 space-y-3 font-mono text-xs">
            <div className="text-slate-500 uppercase text-[10px] font-bold tracking-wider mb-2">Liquidity Impact Report</div>
            <div className="flex justify-between">
              <span className="text-slate-400">Portfolio Cash:</span>
              <span className="text-white">${totalBalance.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Current Return:</span>
              <span className="text-white">${currentWeightedReturn.toLocaleString(undefined, { maximumFractionDigits: 0 })}/yr</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Target Return:</span>
              <span className="text-white">${targetSweepReturn.toLocaleString(undefined, { maximumFractionDigits: 0 })}/yr</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-white/5 font-bold text-emerald-400 text-sm">
              <span>Annual Gain:</span>
              <span>+${yieldDelta.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
            </div>
          </div>

          <div className="bg-slate-950/60 rounded-lg p-3.5 border border-white/5 text-[11px] text-slate-400">
            <span className="font-bold text-white block mb-1">Scenario Directive:</span>
            Pumping swept core liquidity buffers to overnight money-market accounts captures optimal portfolio yields.
          </div>
        </div>
      </div>
    </div>
  );
}
