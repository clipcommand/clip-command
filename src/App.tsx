import React, { useMemo, useState } from 'react';
import { CreatorCommand } from './components/CreatorCommand';
import { EcommerceCommand } from './components/EcommerceCommand';
import {
  FinancialCentre,
  type FinancialRecord,
  type PaymentStatus,
} from './components/FinancialCentre';
import { getInitialSession } from './lib/auth';
import { getAppConfig } from './lib/config';
import { getSupabaseStatus } from './lib/supabase';

type NavSection =
  | 'overview'
  | 'creator'
  | 'ecommerce'
  | 'finance'
  | 'ai'
  | 'marketing'
  | 'analytics'
  | 'settings';

type DivisionFilter = 'all' | 'creator' | 'ecommerce';
type TimeframeOption = 'daily' | 'weekly' | 'monthly' | 'annual';

const INITIAL_RECORDS: FinancialRecord[] = [
  {
    id: 'FIN-001',
    entryType: 'income',
    division: 'creator',
    category: 'Content Rewards',
    sourcePlatform: 'Content Rewards',
    referenceCode: 'CR-104',
    description: 'Content Rewards Clip Payout — Hook Batch #4',
    originalCurrency: 'MYR',
    originalAmount: 640.0,
    exchangeRateToMyr: 1.0,
    myrAmount: 640.0,
    paymentStatus: 'Paid',
    transactionDate: '2026-12-04',
    actualPaymentDate: '2026-12-04',
  },
  {
    id: 'FIN-002',
    entryType: 'income',
    division: 'creator',
    category: 'Affiliate commissions',
    sourcePlatform: 'TikTok Shop',
    referenceCode: 'AFF-209',
    description: 'Short-Form Affiliate Commission',
    originalCurrency: 'MYR',
    originalAmount: 285.5,
    exchangeRateToMyr: 1.0,
    myrAmount: 285.5,
    paymentStatus: 'Pending',
    transactionDate: '2026-12-08',
    expectedPaymentDate: '2026-12-20',
  },
  {
    id: 'FIN-003',
    entryType: 'expense',
    division: 'ecommerce',
    category: 'Supplier payments',
    sourcePlatform: 'Alibaba',
    referenceCode: 'SUP-018',
    description: 'Supplier Sourcing — Desk & Clip Gear',
    originalCurrency: 'MYR',
    originalAmount: 410.0,
    exchangeRateToMyr: 1.0,
    myrAmount: 410.0,
    paymentStatus: 'Paid',
    transactionDate: '2026-12-03',
    actualPaymentDate: '2026-12-03',
  },
  {
    id: 'FIN-004',
    entryType: 'income',
    division: 'ecommerce',
    category: 'Product sales',
    sourcePlatform: 'Direct Store',
    referenceCode: 'ORD-1042',
    description: 'Direct Storefront Order #1042',
    originalCurrency: 'MYR',
    originalAmount: 520.0,
    exchangeRateToMyr: 1.0,
    myrAmount: 520.0,
    paymentStatus: 'Paid',
    transactionDate: '2026-12-10',
    actualPaymentDate: '2026-12-10',
  },
  {
    id: 'FIN-005',
    entryType: 'income',
    division: 'ecommerce',
    category: 'Dropshipping',
    sourcePlatform: 'CJdropshipping',
    referenceCode: 'ORD-1045',
    description: 'Order #1045 Pending Settlement',
    originalCurrency: 'MYR',
    originalAmount: 310.0,
    exchangeRateToMyr: 1.0,
    myrAmount: 310.0,
    paymentStatus: 'Pending',
    transactionDate: '2026-12-09',
    expectedPaymentDate: '2026-12-18',
  },
  {
    id: 'FIN-006',
    entryType: 'expense',
    division: 'creator',
    category: 'Software',
    sourcePlatform: 'Canva / Tools',
    referenceCode: 'TOOL-007',
    description: 'Creator Editing & Design Tools',
    originalCurrency: 'MYR',
    originalAmount: 95.0,
    exchangeRateToMyr: 1.0,
    myrAmount: 95.0,
    paymentStatus: 'Paid',
    transactionDate: '2026-12-01',
    actualPaymentDate: '2026-12-01',
  },
];

const NAV_ITEMS: { id: NavSection; label: string; shortLabel: string; roadmapStage: string }[] = [
  { id: 'overview', label: 'Overview', shortLabel: 'Home', roadmapStage: 'Stage 1 · Active' },
  { id: 'creator', label: 'Creator Command', shortLabel: 'Creator', roadmapStage: 'Stage 3 · Active' },
  { id: 'ecommerce', label: 'E-commerce Command', shortLabel: 'Store', roadmapStage: 'Stage 4 · Active' },
  { id: 'finance', label: 'Financial Centre', shortLabel: 'Finance', roadmapStage: 'Stage 2 · Active' },
  { id: 'ai', label: 'AI Workforce', shortLabel: 'AI', roadmapStage: 'Stage 5 · Planned' },
  { id: 'marketing', label: 'Marketing Centre', shortLabel: 'Market', roadmapStage: 'Stage 6 · Planned' },
  { id: 'analytics', label: 'Analytics', shortLabel: 'Stats', roadmapStage: 'Stage 7 · Planned' },
  { id: 'settings', label: 'Settings', shortLabel: 'Setup', roadmapStage: 'Stage 1 / 8 · Ready' },
];

const AI_ROSTER_PREVIEW = [
  'Product Research Agent',
  'Supplier Research Agent',
  'Product Listing Agent',
  'Content Assistant',
  'Campaign Manager',
  'Publishing Assistant',
  'Customer Service Assistant',
  'Financial Analyst',
  'Business Performance Analyst',
  'Marketing Strategist',
];

function formatMyr(value: number): string {
  return `RM ${value.toLocaleString('en-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function App() {
  const appConfig = useMemo(() => getAppConfig(), []);
  const supabaseStatus = useMemo(() => getSupabaseStatus(), []);
  const initialSession = useMemo(() => getInitialSession(), []);

  const [darkMode, setDarkMode] = useState(true);
  const [activeNav, setActiveNav] = useState<NavSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [division, setDivision] = useState<DivisionFilter>('all');
  const [timeframe, setTimeframe] = useState<TimeframeOption>('monthly');
  const [records, setRecords] = useState<FinancialRecord[]>(INITIAL_RECORDS);

  const [quickTitle, setQuickTitle] = useState('');
  const [quickAmount, setQuickAmount] = useState('');
  const [quickType, setQuickType] = useState<'income' | 'expense'>('income');
  const [quickDivision, setQuickDivision] = useState<'creator' | 'ecommerce'>('creator');
  const [quickStatus, setQuickStatus] = useState<'Paid' | 'Pending'>('Paid');

  function handleAddRecord(newRecord: FinancialRecord) {
    setRecords((prev) => [newRecord, ...prev]);
  }

  function handleUpdateStatus(id: string, nextStatus: PaymentStatus) {
    setRecords((prev) =>
      prev.map((rec) =>
        rec.id === id
          ? {
              ...rec,
              paymentStatus: nextStatus,
              actualPaymentDate:
                nextStatus === 'Paid'
                  ? rec.actualPaymentDate || '2026-12-11'
                  : rec.actualPaymentDate,
            }
          : rec
      )
    );
  }

  const filteredRecords = useMemo(() => {
    return records.filter((entry) => division === 'all' || entry.division === division);
  }, [records, division]);

  const metrics = useMemo(() => {
    const scope = filteredRecords;
    const grossRevenue = scope
      .filter(
        (e) =>
          e.entryType === 'income' &&
          e.paymentStatus !== 'Cancelled' &&
          e.paymentStatus !== 'Rejected'
      )
      .reduce((sum, e) => sum + e.myrAmount, 0);

    const receivedIncome = scope
      .filter((e) => e.entryType === 'income' && e.paymentStatus === 'Paid')
      .reduce((sum, e) => sum + e.myrAmount, 0);

    const pendingIncome = scope
      .filter(
        (e) =>
          e.entryType === 'income' &&
          (e.paymentStatus === 'Pending' ||
            e.paymentStatus === 'Expected' ||
            e.paymentStatus === 'Approved' ||
            e.paymentStatus === 'Processing')
      )
      .reduce((sum, e) => sum + e.myrAmount, 0);

    const totalExpenses = scope
      .filter((e) => e.entryType === 'expense' && e.paymentStatus !== 'Cancelled')
      .reduce((sum, e) => sum + e.myrAmount, 0);

    // Realised profit strictly uses received cash minus recorded expenses
    const realisedProfit = receivedIncome - totalExpenses;
    // Estimated profit reflects total recorded revenue minus recorded expenses (never treated as cash)
    const estimatedProfit = grossRevenue - totalExpenses;

    const creatorIncome = records
      .filter(
        (e) =>
          e.division === 'creator' &&
          e.entryType === 'income' &&
          e.paymentStatus === 'Paid'
      )
      .reduce((sum, e) => sum + e.myrAmount, 0);
    const creatorExpense = records
      .filter(
        (e) =>
          e.division === 'creator' &&
          e.entryType === 'expense' &&
          e.paymentStatus !== 'Cancelled'
      )
      .reduce((sum, e) => sum + e.myrAmount, 0);

    const ecomIncome = records
      .filter(
        (e) =>
          e.division === 'ecommerce' &&
          e.entryType === 'income' &&
          e.paymentStatus === 'Paid'
      )
      .reduce((sum, e) => sum + e.myrAmount, 0);
    const ecomExpense = records
      .filter(
        (e) =>
          e.division === 'ecommerce' &&
          e.entryType === 'expense' &&
          e.paymentStatus !== 'Cancelled'
      )
      .reduce((sum, e) => sum + e.myrAmount, 0);

    const activeCreatorEntries = records.filter((e) => e.division === 'creator').length;
    const activeEcomEntries = records.filter((e) => e.division === 'ecommerce').length;

    return {
      grossRevenue,
      receivedIncome,
      pendingIncome,
      totalExpenses,
      realisedProfit,
      estimatedProfit,
      creatorProfit: creatorIncome - creatorExpense,
      ecomProfit: ecomIncome - ecomExpense,
      activeCreatorEntries,
      activeEcomEntries,
    };
  }, [filteredRecords, records]);

  function handleAddQuickEntry(e: React.FormEvent) {
    e.preventDefault();
    const numeric = parseFloat(quickAmount);
    if (!quickTitle.trim() || Number.isNaN(numeric) || numeric <= 0) return;

    const newRecord: FinancialRecord = {
      id: `FIN-${String(records.length + 1).padStart(3, '0')}`,
      entryType: quickType,
      division: quickDivision,
      category: quickType === 'income' ? 'Other business income' : 'Business operations',
      sourcePlatform: 'Quick Entry',
      referenceCode: `QE-${Date.now().toString().slice(-4)}`,
      description: quickTitle.trim(),
      originalCurrency: 'MYR',
      originalAmount: Number(numeric.toFixed(2)),
      exchangeRateToMyr: 1.0,
      myrAmount: Number(numeric.toFixed(2)),
      paymentStatus: quickStatus,
      transactionDate: '2026-12-11',
      actualPaymentDate: quickStatus === 'Paid' ? '2026-12-11' : undefined,
    };

    handleAddRecord(newRecord);
    setQuickTitle('');
    setQuickAmount('');
  }

  function handleSelectNav(section: NavSection) {
    setActiveNav(section);
    setMobileMenuOpen(false);
  }

  const themeClasses = darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900';
  const cardClasses = darkMode
    ? 'bg-slate-900/90 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900';
  const subBoxClasses = darkMode
    ? 'border-slate-800 bg-slate-950/70'
    : 'border-slate-200 bg-slate-50';
  const mutedText = darkMode ? 'text-slate-400' : 'text-slate-600';

  const currentNavMeta = NAV_ITEMS.find((item) => item.id === activeNav) ?? NAV_ITEMS[0];

  return (
    <div className={`min-h-screen pb-24 md:pb-10 transition-colors ${themeClasses}`}>
      {/* Top Command Header */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur ${
          darkMode ? 'bg-slate-950/90 border-slate-800' : 'bg-white/90 border-slate-200'
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span className="text-sm font-bold tracking-wider uppercase">
                {appConfig.appName}
              </span>
              <span
                className={`text-xs px-2 py-0.5 rounded border ${
                  darkMode
                    ? 'border-slate-700 text-slate-300'
                    : 'border-slate-300 text-slate-700'
                }`}
              >
                {appConfig.version} · {appConfig.budgetMode}
              </span>
            </div>
            <p className={`text-xs ${mutedText}`}>
              Creator &amp; Dropshipping Operating System ({appConfig.currency})
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium md:hidden ${
                darkMode
                  ? 'border-slate-700 bg-slate-900 text-slate-200'
                  : 'border-slate-300 bg-slate-100 text-slate-800'
              }`}
            >
              {mobileMenuOpen ? 'Close 8 Tabs' : 'All 8 Tabs'}
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                darkMode
                  ? 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
                  : 'border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200'
              }`}
            >
              {darkMode ? 'Light Mode' : 'Dark Mode'}
            </button>
          </div>
        </div>

        {/* Mobile Drawer for All 8 Navigation Sections */}
        {mobileMenuOpen && (
          <div
            className={`border-t px-4 py-3 md:hidden ${
              darkMode ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <p className={`text-[11px] font-semibold uppercase mb-2 ${mutedText}`}>
              Command Centre Sections (1–8)
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {NAV_ITEMS.map((item) => {
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectNav(item.id)}
                    className={`rounded-lg px-3 py-2 text-left text-xs font-medium border ${
                      active
                        ? 'bg-emerald-500 text-slate-950 border-emerald-500 font-semibold'
                        : darkMode
                        ? 'border-slate-800 bg-slate-900 text-slate-200'
                        : 'border-slate-200 bg-slate-50 text-slate-800'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Desktop Navigation Bar */}
        <nav className="mx-auto hidden max-w-6xl gap-1 overflow-x-auto px-4 pb-2 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNav(item.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition ${
                  active
                    ? 'bg-emerald-500 text-slate-950 font-semibold'
                    : darkMode
                    ? 'text-slate-300 hover:bg-slate-900'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-4 pt-4">
        {/* Global Filters: Division & Horizon */}
        <section className={`rounded-xl border p-3.5 ${cardClasses}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`text-xs font-medium mr-1 ${mutedText}`}>Division:</span>
              {(
                [
                  { id: 'all', label: 'Combined' },
                  { id: 'creator', label: 'Creator' },
                  { id: 'ecommerce', label: 'E-commerce' },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDivision(d.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                    division === d.id
                      ? 'bg-emerald-500 text-slate-950'
                      : darkMode
                      ? 'bg-slate-800 text-slate-300'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`text-xs font-medium mr-1 ${mutedText}`}>Overview:</span>
              {(['daily', 'weekly', 'monthly', 'annual'] as const).map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframe(tf)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize ${
                    timeframe === tf
                      ? darkMode
                        ? 'bg-slate-100 text-slate-950'
                        : 'bg-slate-900 text-white'
                      : darkMode
                      ? 'bg-slate-800 text-slate-300'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>
        </section>

        {activeNav === 'overview' && (
          <>
            {/* Core Financial KPIs */}
            <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              <div className={`rounded-xl border p-4 ${cardClasses}`}>
                <p className={`text-xs ${mutedText}`}>Total Recorded Revenue</p>
                <p className="mt-1 text-lg font-bold">{formatMyr(metrics.grossRevenue)}</p>
                <p className={`mt-1 text-[11px] ${mutedText}`}>Paid + Pending combined</p>
              </div>

              <div className={`rounded-xl border p-4 ${cardClasses}`}>
                <p className={`text-xs ${mutedText}`}>Actual Received Income</p>
                <p className="mt-1 text-lg font-bold text-emerald-400">
                  {formatMyr(metrics.receivedIncome)}
                </p>
                <p className={`mt-1 text-[11px] ${mutedText}`}>Cleared cash only</p>
              </div>

              <div className={`rounded-xl border p-4 ${cardClasses}`}>
                <p className={`text-xs ${mutedText}`}>Pending Income</p>
                <p className="mt-1 text-lg font-bold text-amber-400">
                  {formatMyr(metrics.pendingIncome)}
                </p>
                <p className={`mt-1 text-[11px] ${mutedText}`}>Excluded from cash profit</p>
              </div>

              <div className={`rounded-xl border p-4 ${cardClasses}`}>
                <p className={`text-xs ${mutedText}`}>Total Expenses</p>
                <p className="mt-1 text-lg font-bold text-rose-400">
                  {formatMyr(metrics.totalExpenses)}
                </p>
                <p className={`mt-1 text-[11px] ${mutedText}`}>Sourcing, tools &amp; ops</p>
              </div>

              <div className={`rounded-xl border p-4 col-span-2 sm:col-span-1 ${cardClasses}`}>
                <p className={`text-xs ${mutedText}`}>Realised Profit</p>
                <p className="mt-1 text-lg font-bold">{formatMyr(metrics.realisedProfit)}</p>
                <p className={`mt-1 text-[11px] ${mutedText}`}>
                  Est. Profit: {formatMyr(metrics.estimatedProfit)}
                </p>
              </div>
            </section>

            {/* Division Profit & Operations Snapshots */}
            <section className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className={`rounded-xl border p-4 space-y-2 ${cardClasses}`}>
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold">Creator Business Realised Profit</h2>
                  <span className="text-xs font-semibold text-emerald-400">
                    {formatMyr(metrics.creatorProfit)}
                  </span>
                </div>
                <p className={`text-xs ${mutedText}`}>
                  Video clipping, Content Rewards, TikTok, Shorts, affiliates &amp; brand deals (
                  {metrics.activeCreatorEntries} ledger entries).
                </p>
                <button
                  type="button"
                  onClick={() => handleSelectNav('creator')}
                  className="text-xs font-medium text-emerald-400 hover:underline"
                >
                  Open Creator Command →
                </button>
              </div>

              <div className={`rounded-xl border p-4 space-y-2 ${cardClasses}`}>
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold">E-commerce Realised Profit</h2>
                  <span className="text-xs font-semibold text-emerald-400">
                    {formatMyr(metrics.ecomProfit)}
                  </span>
                </div>
                <p className={`text-xs ${mutedText}`}>
                  Product research, suppliers, order fulfilment, margins &amp; returns (
                  {metrics.activeEcomEntries} ledger entries).
                </p>
                <button
                  type="button"
                  onClick={() => handleSelectNav('ecommerce')}
                  className="text-xs font-medium text-emerald-400 hover:underline"
                >
                  Open E-commerce Command →
                </button>
              </div>
            </section>

            {/* Quick Entry & Live Ledger Preview */}
            <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <form
                onSubmit={handleAddQuickEntry}
                className={`rounded-xl border p-4 space-y-3 ${cardClasses}`}
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold">Quick Record Entry (MYR)</h2>
                  <button
                    type="button"
                    onClick={() => handleSelectNav('finance')}
                    className="text-xs font-medium text-emerald-400 hover:underline"
                  >
                    Full Financial Centre →
                  </button>
                </div>
                <div>
                  <label className={`block text-xs mb-1 ${mutedText}`}>Description</label>
                  <input
                    type="text"
                    value={quickTitle}
                    onChange={(e) => setQuickTitle(e.target.value)}
                    placeholder="e.g., TikTok clip payout or AliExpress unit"
                    className={`w-full rounded-lg border px-3 py-2 text-sm ${
                      darkMode
                        ? 'border-slate-700 bg-slate-950 text-white'
                        : 'border-slate-300 bg-white text-slate-900'
                    }`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className={`block text-xs mb-1 ${mutedText}`}>Amount (RM)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={quickAmount}
                      onChange={(e) => setQuickAmount(e.target.value)}
                      placeholder="150.00"
                      className={`w-full rounded-lg border px-3 py-2 text-sm ${
                        darkMode
                          ? 'border-slate-700 bg-slate-950 text-white'
                          : 'border-slate-300 bg-white text-slate-900'
                      }`}
                    />
                  </div>

                  <div>
                    <label className={`block text-xs mb-1 ${mutedText}`}>Type</label>
                    <select
                      value={quickType}
                      onChange={(e) => setQuickType(e.target.value as 'income' | 'expense')}
                      className={`w-full rounded-lg border px-3 py-2 text-sm ${
                        darkMode
                          ? 'border-slate-700 bg-slate-950 text-white'
                          : 'border-slate-300 bg-white text-slate-900'
                      }`}
                    >
                      <option value="income">Income</option>
                      <option value="expense">Expense</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className={`block text-xs mb-1 ${mutedText}`}>Division</label>
                    <select
                      value={quickDivision}
                      onChange={(e) =>
                        setQuickDivision(e.target.value as 'creator' | 'ecommerce')
                      }
                      className={`w-full rounded-lg border px-3 py-2 text-sm ${
                        darkMode
                          ? 'border-slate-700 bg-slate-950 text-white'
                          : 'border-slate-300 bg-white text-slate-900'
                      }`}
                    >
                      <option value="creator">Creator</option>
                      <option value="ecommerce">E-commerce</option>
                    </select>
                  </div>

                  <div>
                    <label className={`block text-xs mb-1 ${mutedText}`}>Status</label>
                    <select
                      value={quickStatus}
                      onChange={(e) => setQuickStatus(e.target.value as 'Paid' | 'Pending')}
                      className={`w-full rounded-lg border px-3 py-2 text-sm ${
                        darkMode
                          ? 'border-slate-700 bg-slate-950 text-white'
                          : 'border-slate-300 bg-white text-slate-900'
                      }`}
                    >
                      <option value="Paid">Paid (Received)</option>
                      <option value="Pending">Pending</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-lg bg-emerald-500 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
                >
                  Save to Command Ledger
                </button>
              </form>

              <div className={`rounded-xl border p-4 space-y-2.5 ${cardClasses}`}>
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold">Recent Activity ({timeframe})</h2>
                  <span className={`text-xs ${mutedText}`}>{filteredRecords.length} items</span>
                </div>
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {filteredRecords.map((item) => (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between rounded-lg border p-2.5 text-xs ${subBoxClasses}`}
                    >
                      <div className="pr-2">
                        <p className="font-medium">{item.description}</p>
                        <p className={mutedText}>
                          {item.division.toUpperCase()} · {item.paymentStatus} ·{' '}
                          {item.transactionDate}
                        </p>
                      </div>
                      <span
                        className={`font-semibold whitespace-nowrap ${
                          item.entryType === 'income' ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {item.entryType === 'income' ? '+' : '-'}
                        {formatMyr(item.myrAmount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {activeNav === 'creator' && (
          <CreatorCommand onAddFinancialRecord={handleAddRecord} darkMode={darkMode} />
        )}

        {activeNav === 'ecommerce' && (
          <EcommerceCommand onAddFinancialRecord={handleAddRecord} darkMode={darkMode} />
        )}

        {activeNav === 'finance' && (
          <FinancialCentre
            records={records}
            onAddRecord={handleAddRecord}
            onUpdateStatus={handleUpdateStatus}
            darkMode={darkMode}
          />
        )}

        {activeNav === 'settings' && (
          <section className={`rounded-xl border p-5 space-y-4 ${cardClasses}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold">Settings &amp; System Architecture Status</h2>
                <p className={`text-xs ${mutedText}`}>
                  Session mode: {initialSession.mode} ({initialSession.role})
                </p>
              </div>
              <span className="rounded bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-400">
                {currentNavMeta.roadmapStage}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className={`rounded-lg border p-3.5 space-y-1.5 text-xs ${subBoxClasses}`}>
                <p className="font-semibold">Supabase Database Status</p>
                <p className={mutedText}>{supabaseStatus.message}</p>
                <p className={mutedText}>Endpoint: {supabaseStatus.urlPreview}</p>
              </div>

              <div className={`rounded-lg border p-3.5 space-y-1.5 text-xs ${subBoxClasses}`}>
                <p className="font-semibold">RM0 Operating Rules</p>
                <p className={mutedText}>
                  Primary Currency: {appConfig.currency} · Initial Budget: {appConfig.budgetMode}
                </p>
                <p className={mutedText}>
                  Never stores social media or bank passwords; human approval required for money
                  actions.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleSelectNav('overview')}
              className="rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950"
            >
              Back to Overview
            </button>
          </section>
        )}

        {activeNav !== 'overview' &&
          activeNav !== 'creator' &&
          activeNav !== 'ecommerce' &&
          activeNav !== 'finance' &&
          activeNav !== 'settings' && (
            <section className={`rounded-xl border p-5 space-y-4 ${cardClasses}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold">{currentNavMeta.label}</h2>
                  <p className={`text-xs ${mutedText}`}>
                    Connected to CLIP COMMAND V2 navigation &amp; MYR state.
                  </p>
                </div>
                <span className="rounded bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-400">
                  {currentNavMeta.roadmapStage}
                </span>
              </div>

              {activeNav === 'ai' && (
                <div className="space-y-2">
                  <p className={`text-xs font-semibold ${mutedText}`}>
                    10 Planned AI Workforce Assistants (No Autonomous Background Bots Without
                    Infrastructure):
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {AI_ROSTER_PREVIEW.map((agentName, idx) => (
                      <div
                        key={agentName}
                        className={`rounded-lg border px-3 py-2 text-xs ${subBoxClasses}`}
                      >
                        {idx + 1}. {agentName} —{' '}
                        <span className={mutedText}>Manual / API-gated</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeNav !== 'ai' && (
                <p className={`text-sm ${mutedText}`}>
                  This module is wired into CLIP COMMAND V2 with honest status reporting. Full
                  workflows, tables, and API-aware setup checks for{' '}
                  <strong>{currentNavMeta.label}</strong> are scheduled in the roadmap stage above
                  without pretending unconfigured APIs are live.
                </p>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleSelectNav('overview')}
                  className="rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950"
                >
                  Back to Overview
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectNav('ecommerce')}
                  className={`rounded-lg border px-3.5 py-2 text-xs font-medium ${
                    darkMode
                      ? 'border-slate-700 text-slate-200'
                      : 'border-slate-300 text-slate-800'
                  }`}
                >
                  Open E-commerce Command
                </button>
              </div>
            </section>
          )}
      </main>

      {/* Mobile-First Bottom Navigation for iPhone */}
      <nav
        className={`fixed bottom-0 inset-x-0 z-20 grid grid-cols-4 gap-1 border-t p-1.5 backdrop-blur md:hidden ${
          darkMode ? 'bg-slate-950/95 border-slate-800' : 'bg-white/95 border-slate-200'
        }`}
      >
        {NAV_ITEMS.slice(0, 4).map((item) => {
          const active = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectNav(item.id)}
              className={`rounded-lg py-1.5 text-[11px] font-medium ${
                active ? 'bg-emerald-500 text-slate-950 font-semibold' : mutedText
              }`}
            >
              {item.shortLabel}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default App;
