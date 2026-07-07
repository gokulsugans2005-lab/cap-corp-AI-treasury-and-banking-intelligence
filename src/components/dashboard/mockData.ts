import { useState, useEffect } from 'react';

export interface Account {
  id: string;
  account_number: string;
  bank_name: string;
  account_name: string;
  currency: string;
  balance: number;
  status: string;
  yield_rate: number;
  sweep_enabled: boolean;
  target_balance: number;
}

export interface Signatory {
  id: string;
  name: string;
  designation: string;
  signing_limit: number;
  role: string;
  status: string;
}

export interface Transaction {
  id: string;
  account_id: string;
  account_number: string;
  bank_name: string;
  booking_date: string;
  value_date: string;
  description: string;
  amount: number;
  transaction_type: 'debit' | 'credit';
  reference_number: string;
  status: 'matched' | 'unreconciled';
  days_pending: number;
}

export interface Charge {
  id: string;
  bank_name: string;
  account_number: string;
  date: string;
  description: string;
  expected_charge: number;
  actual_charge: number;
  discrepancy: number;
  status: 'Audited' | 'Disputed';
}

export interface RoundTrip {
  id: string;
  from_account: string;
  to_account: string;
  amount: number;
  date: string;
  reference: string;
  time: string;
}

export interface ComplianceAlert {
  id: string;
  date: string;
  account: string;
  amount: number;
  requestor: string;
  approved_by: string;
  violation_type: string;
  severity: 'High' | 'Medium' | 'Low';
  status: 'Flagged' | 'Under Review' | 'Approved with Warning' | 'Blocked';
}

export interface HealthMetric {
  Month: string;
  HealthIndex: number;
  MatchedRate: number;
  ChargeLeakages: number;
  ComplianceScore: number;
}

// Initial mock datasets matching Python data_generator
export const initialAccounts: Account[] = [
  { id: "acc-1", account_number: "JPM-USD-8829", bank_name: "JPMorgan Chase", account_name: "Operating Account A", currency: "USD", balance: 45281900.50, status: "Active", yield_rate: 0.0005, sweep_enabled: false, target_balance: 5000000.0 },
  { id: "acc-2", account_number: "HSBC-GBP-4772", bank_name: "HSBC UK", account_name: "Global Treasury Pool", currency: "GBP", balance: 18274090.80, status: "Active", yield_rate: 0.0012, sweep_enabled: true, target_balance: 2000000.0 },
  { id: "acc-3", account_number: "CITI-EUR-9102", bank_name: "Citibank", account_name: "EMEA Operations", currency: "EUR", balance: 12940810.15, status: "Active", yield_rate: 0.0002, sweep_enabled: false, target_balance: 3000000.0 },
  { id: "acc-4", account_number: "BARC-USD-5531", bank_name: "Barclays", account_name: "Escrow Account", currency: "USD", balance: 5420000.00, status: "Active", yield_rate: 0.0425, sweep_enabled: false, target_balance: 5000000.0 },
  { id: "acc-5", account_number: "SCB-AED-3329", bank_name: "Standard Chartered", account_name: "APAC Payroll", currency: "AED", balance: 8290000.00, status: "Suspended", yield_rate: 0.0000, sweep_enabled: false, target_balance: 1000000.0 }
];

export const initialSignatories: Signatory[] = [
  { id: "sig-1", name: "Marcus Vance", designation: "Group CFO", signing_limit: 10000000.00, role: "Group A", status: "Active" },
  { id: "sig-2", name: "Elena Rostova", designation: "VP Treasury", signing_limit: 5000000.00, role: "Group A", status: "Active" },
  { id: "sig-3", name: "David Kim", designation: "Treasury Manager", signing_limit: 1000000.00, role: "Group B", status: "Active" },
  { id: "sig-4", name: "Sarah Jenkins", designation: "Associate Treasurer", signing_limit: 150000.00, role: "Group C", status: "Active" },
  { id: "sig-5", name: "Rajesh Gupta", designation: "FinOps Director", signing_limit: 3000000.00, role: "Group B", status: "Active" }
];

export const initialTransactions: Transaction[] = [
  // Exceptions/Unreconciled items first for visibility
  { id: "tx-1", account_id: "acc-1", account_number: "JPM-USD-8829", bank_name: "JPMorgan Chase", booking_date: "2026-06-28", value_date: "2026-06-29", description: "Vendor Payment - Accel Corp", amount: 482900.00, transaction_type: "debit", reference_number: "FTX1000001", status: "unreconciled", days_pending: 9 },
  { id: "tx-2", account_id: "acc-2", account_number: "HSBC-GBP-4772", bank_name: "HSBC UK", booking_date: "2026-06-14", value_date: "2026-06-15", description: "Intercompany Transfer", amount: 125000.00, transaction_type: "debit", reference_number: "FTX1000002", status: "unreconciled", days_pending: 23 },
  { id: "tx-3", account_id: "acc-3", account_number: "CITI-EUR-9102", bank_name: "Citibank", booking_date: "2026-05-18", value_date: "2026-05-20", description: "Office Lease EMEA", amount: 95000.00, transaction_type: "debit", reference_number: "FTX1000003", status: "unreconciled", days_pending: 50 },
  { id: "tx-4", account_id: "acc-1", account_number: "JPM-USD-8829", bank_name: "JPMorgan Chase", booking_date: "2026-04-05", value_date: "2026-04-05", description: "Consulting Fee - McKinsey", amount: 350000.00, transaction_type: "debit", reference_number: "FTX1000004", status: "unreconciled", days_pending: 93 },
  // Matched items
  { id: "tx-5", account_id: "acc-1", account_number: "JPM-USD-8829", bank_name: "JPMorgan Chase", booking_date: "2026-07-01", value_date: "2026-07-01", description: "Customer Receipt - Alpha Inc", amount: 1540200.00, transaction_type: "credit", reference_number: "FTX1000005", status: "matched", days_pending: 0 },
  { id: "tx-6", account_id: "acc-2", account_number: "HSBC-GBP-4772", bank_name: "HSBC UK", booking_date: "2026-07-02", value_date: "2026-07-03", description: "Payroll Funding", amount: 2840000.00, transaction_type: "debit", reference_number: "FTX1000006", status: "matched", days_pending: 0 },
  { id: "tx-7", account_id: "acc-3", account_number: "CITI-EUR-9102", bank_name: "Citibank", booking_date: "2026-07-02", value_date: "2026-07-02", description: "Customer Receipt - Zenith Ltd", amount: 890000.00, transaction_type: "credit", reference_number: "FTX1000007", status: "matched", days_pending: 0 },
  { id: "tx-8", account_id: "acc-4", account_number: "BARC-USD-5531", bank_name: "Barclays", booking_date: "2026-07-04", value_date: "2026-07-04", description: "AWS Hosting Billing", amount: 14500.00, transaction_type: "debit", reference_number: "FTX1000008", status: "matched", days_pending: 0 }
];

export const initialCharges: Charge[] = [
  { id: "chg-1", bank_name: "HSBC UK", account_number: "HSBC-GBP-4772", date: "2026-06-25", description: "Wire Outward Fee", expected_charge: 22.00, actual_charge: 37.00, discrepancy: 15.00, status: "Disputed" },
  { id: "chg-2", bank_name: "JPMorgan Chase", account_number: "JPM-USD-8829", date: "2026-06-26", description: "Wire Outward Fee", expected_charge: 20.00, actual_charge: 20.00, discrepancy: 0.00, status: "Audited" },
  { id: "chg-3", bank_name: "Barclays", account_number: "BARC-USD-5531", date: "2026-06-27", description: "FX Charge", expected_charge: 150.00, actual_charge: 195.00, discrepancy: 45.00, status: "Disputed" },
  { id: "chg-4", bank_name: "Citibank", account_number: "CITI-EUR-9102", date: "2026-06-28", description: "Monthly Service Fee", expected_charge: 50.00, actual_charge: 50.00, discrepancy: 0.00, status: "Audited" }
];

export const initialRoundTrips: RoundTrip[] = [
  // Loop A
  { id: "rt-1", from_account: "JPM-USD-8829", to_account: "HSBC-GBP-4772", amount: 1500000.00, date: "2026-06-25", reference: "RT-LOOP-A1", time: "10:30 AM" },
  { id: "rt-2", from_account: "HSBC-GBP-4772", to_account: "CITI-EUR-9102", amount: 1500000.00, date: "2026-06-26", reference: "RT-LOOP-A2", time: "02:15 PM" },
  { id: "rt-3", from_account: "CITI-EUR-9102", to_account: "JPM-USD-8829", amount: 1500000.00, date: "2026-06-27", reference: "RT-LOOP-A3", time: "09:00 AM" },
  // Loop B
  { id: "rt-4", from_account: "HSBC-GBP-4772", to_account: "BARC-USD-5531", amount: 750000.00, date: "2026-07-03", reference: "RT-LOOP-B1", time: "11:45 AM" },
  { id: "rt-5", from_account: "BARC-USD-5531", to_account: "HSBC-GBP-4772", amount: 750000.00, date: "2026-07-04", reference: "RT-LOOP-B2", time: "04:30 PM" }
];

export const initialCompliance: ComplianceAlert[] = [
  { id: "sc-1", date: "2026-07-05", account: "JPM-USD-8829", amount: 6200000.00, requestor: "Elena Rostova (Limit: $5M)", approved_by: "Elena Rostova", violation_type: "Limit Breached", severity: "High", status: "Flagged" },
  { id: "sc-2", date: "2026-07-02", account: "CITI-EUR-9102", amount: 1200000.00, requestor: "David Kim (Limit: $1M)", approved_by: "David Kim", violation_type: "Dual Control Violated", severity: "Medium", status: "Under Review" },
  { id: "sc-3", date: "2026-06-29", account: "HSBC-GBP-4772", amount: 180000.00, requestor: "Sarah Jenkins (Limit: $150k)", approved_by: "Sarah Jenkins", violation_type: "Limit Breached", severity: "Low", status: "Approved with Warning" },
  { id: "sc-4", date: "2026-06-22", account: "JPM-USD-8829", amount: 11500000.00, requestor: "Marcus Vance (Limit: $10M)", approved_by: "Marcus Vance", violation_type: "Limit Breached & Dual Control", severity: "High", status: "Blocked" }
];

export const initialHealth: HealthMetric[] = [
  { Month: "Jan", HealthIndex: 92.4, MatchedRate: 95.2, ChargeLeakages: 320, ComplianceScore: 98.0 },
  { Month: "Feb", HealthIndex: 89.1, MatchedRate: 91.0, ChargeLeakages: 840, ComplianceScore: 94.0 },
  { Month: "Mar", HealthIndex: 91.5, MatchedRate: 94.1, ChargeLeakages: 510, ComplianceScore: 96.0 },
  { Month: "Apr", HealthIndex: 94.8, MatchedRate: 96.5, ChargeLeakages: 180, ComplianceScore: 99.0 },
  { Month: "May", HealthIndex: 87.2, MatchedRate: 88.4, ChargeLeakages: 1250, ComplianceScore: 88.0 },
  { Month: "Jun", HealthIndex: 95.0, MatchedRate: 97.2, ChargeLeakages: 110, ComplianceScore: 100.0 }
];

// Helper to manage store in state & sync with localStorage
export function useTreasuryStore() {
  const [accounts, setAccounts] = useState<Account[]>(() => {
    const saved = localStorage.getItem('capai_db_accounts');
    return saved ? JSON.parse(saved) : initialAccounts;
  });

  const [signatories, setSignatories] = useState<Signatory[]>(() => {
    const saved = localStorage.getItem('capai_db_signatories');
    return saved ? JSON.parse(saved) : initialSignatories;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('capai_db_transactions');
    return saved ? JSON.parse(saved) : initialTransactions;
  });

  const [charges, setCharges] = useState<Charge[]>(() => {
    const saved = localStorage.getItem('capai_db_charges');
    return saved ? JSON.parse(saved) : initialCharges;
  });

  const [roundTrips, setRoundTrips] = useState<RoundTrip[]>(() => {
    const saved = localStorage.getItem('capai_db_round_trips');
    return saved ? JSON.parse(saved) : initialRoundTrips;
  });

  const [compliance, setCompliance] = useState<ComplianceAlert[]>(() => {
    const saved = localStorage.getItem('capai_db_compliance');
    return saved ? JSON.parse(saved) : initialCompliance;
  });

  const [health, setHealth] = useState<HealthMetric[]>(() => {
    const saved = localStorage.getItem('capai_db_health');
    return saved ? JSON.parse(saved) : initialHealth;
  });

  // Threshold States
  const [minLoopAmount, setMinLoopAmount] = useState<number>(500000);
  const [maxLoopWindow, setMaxLoopWindow] = useState<number>(5);
  const [targetSweepRate, setTargetSweepRate] = useState<number>(4.5);
  const [dbMode, setDbMode] = useState<string>(() => localStorage.getItem('capai_db_mode') || 'Mock/Local Mode');

  useEffect(() => {
    localStorage.setItem('capai_db_accounts', JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem('capai_db_signatories', JSON.stringify(signatories));
  }, [signatories]);

  useEffect(() => {
    localStorage.setItem('capai_db_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('capai_db_charges', JSON.stringify(charges));
  }, [charges]);

  useEffect(() => {
    localStorage.setItem('capai_db_round_trips', JSON.stringify(roundTrips));
  }, [roundTrips]);

  useEffect(() => {
    localStorage.setItem('capai_db_compliance', JSON.stringify(compliance));
  }, [compliance]);

  useEffect(() => {
    localStorage.setItem('capai_db_health', JSON.stringify(health));
  }, [health]);

  useEffect(() => {
    localStorage.setItem('capai_db_mode', dbMode);
  }, [dbMode]);

  const resetAllData = () => {
    setAccounts(initialAccounts);
    setSignatories(initialSignatories);
    setTransactions(initialTransactions);
    setCharges(initialCharges);
    setRoundTrips(initialRoundTrips);
    setCompliance(initialCompliance);
    setHealth(initialHealth);
  };

  return {
    accounts, setAccounts,
    signatories, setSignatories,
    transactions, setTransactions,
    charges, setCharges,
    roundTrips, setRoundTrips,
    compliance, setCompliance,
    health, setHealth,
    minLoopAmount, setMinLoopAmount,
    maxLoopWindow, setMaxLoopWindow,
    targetSweepRate, setTargetSweepRate,
    dbMode, setDbMode,
    resetAllData
  };
}
