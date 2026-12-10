import React, { useMemo, useState } from 'react';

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

interface LedgerEntry {
  id: string;
  title: string;
  division: 'creator' | 'ecommerce';
  category: string;
  type: 'income' | 'expense';
  amountMyr: number;
  status: 'Paid' | 'Pending' | 'Processing';
  timeframe: TimeframeOption;
  dateLabel: string;
}

const INITIAL_LEDGER: LedgerEntry[] = [
  {
    id: 'TXN-001',
    title: 'Content Rewards Clip Payout — Hook Batch #4',
    division: 'creator',
    category: 'Content Rewards',
    type: 'income',
    amountMyr: 640.0,
    status: 'Paid',
    timeframe: 'monthly',
    dateLabel: '2026-12-04',
  },
  {
    id: 'TXN-002',
    title: 'Short-Form Affiliate Commission',
    division: 'creator',
    category: 'Affiliate commissions',
    type: 'income',
    amountMyr: 285.5,
    status: 'Pending',
    timeframe: 'weekly',
    dateLabel: '2026-12-08',
  },
  {
    id: 'TXN-003',
    title: 'Supplier Sourcing — Desk & Clip Gear',
    division: 'ecommerce',
    category: 'Supplier payments',
    type: 'expense',
    amountMyr: 410.0,
    status: 'Paid',
    timeframe: 'monthly',
    dateLabel: '2026-12-03',
  },
  {
    id: 'TXN-004',
    title: 'Direct Storefront Order #1042',
    division: 'ecommerce',
    category: 'Product sales',
    type: 'income',
    amountMyr: 520.0,
    status: 'Paid',
    timeframe: 'daily',
    dateLabel: '2026-12-10',
  },
  {
    id: 'TXN-005',
    title: 'Order #1045 Pending Settlement',
    division: 'ecommerce',
    category: 'Dropshipping',
    type: 'income',
    amountMyr: 310.0,
    status: 'Pending',
    timeframe: 'weekly',
    dateLabel: '2026-12-09',
  },
  {
    id: 'TXN-006',
    title: 'Creator Editing & Storage Tools',
    division: 'creator',
    category: 'Software',
    type: 'expense',
    amountMyr: 95.0,
    status: 'Paid',
    timeframe: 'monthly',
    dateLabel: '2026-12-01',
  },
];

const NAV_ITEMS: { id: NavSection; label: string; shortLabel: string }[] = [
  { id: 'overview', label: 'Overview', shortLabel: 'Home' },
  { id: 'creator', label: 'Creator Command', shortLabel: 'Creator' },
  { id: 'ecommerce', label: 'E-commerce Command', shortLabel: 'Store' },
  { id: 'finance', label: 'Financial Centre', shortLabel: 'Finance' },
  { id: 'ai', label: 'AI Workforce', shortLabel: 'AI' },
  { id: 'marketing', label: 'Marketing Centre', shortLabel: 'Market' },
  { id: 'analytics', label: 'Analytics', shortLabel: 'Stats' },
  { id: 'settings', label: 'Settings', shortLabel: 'Setup' },
];

function formatMyr(value: number): string {
  return `RM ${value.toLocaleString('en-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [activeNav, setActiveNav] = useState<NavSection>('overview');
  const [division, setDivision] = useState<DivisionFilter>('all');
  const [timeframe, setTimeframe] = useState<TimeframeOption>('monthly');
  const [ledger, setLedger] = useState<LedgerEntry[]>(INITIAL_LEDGER);
  const [quickTitle, setQuickTitle] = useState('');
  const [quickAmount, setQuickAmount] = useState('');
  const [quickType, setQuickType] = useState<'income' | 'expense'>('income');
  const [quickDivision, setQuickDivision] = useState<'creator' | 'ecommerce'>('creator');
  const [quickStatus, setQuickStatus] = useState<'Paid' | 'Pending'>('Paid');

  const filteredEntries = useMemo(() => {
    return ledger.filter((entry) => {
      const matchesDivision = division === 'all' || entry.division === division;
      return matchesDivision;
    });
  }, [ledger, division]);

  const metrics = useMemo(() => {
    const scope = filteredEntries;
    const grossRevenue = scope
      .filter((e) => e.type === 'income')
      .reduce((sum, e) => sum + e.amountMyr, 0);

    const receivedIncome = scope
      .filter((e) => e.type === 'income' && e.status === 'Paid')
      .reduce((sum, e) => sum + e.amountMyr, 0);

    const pendingIncome = scope
      .filter((e) => e.type === 'income' && e.status !== 'Paid')
      .reduce((sum, e) => sum + e.amountMyr, 0);

    const totalExpenses = scope
      .filter((e) => e.type === 'expense')
      .reduce((sum, e) => sum + e.amountMyr, 0);

    // Realised profit strictly uses received income minus recorded expenses
    const realisedProfit = receivedIncome - totalExpenses;
    // Estimated profit reflects total recorded revenue minus recorded expenses (clearly separated from realised cash profit)
    const estimatedProfit = grossRevenue - totalExpenses;

    const creatorIncome = ledger
      .filter((e) => e.division === 'creator' && e.type === 'income' && e.status === 'Paid')
      .reduce((sum, e) => sum + e.amountMyr, 0);
    const creatorExpense = ledger
      .filter((e) => e.division === 'creator' && e.type === 'expense')
      .reduce((sum, e) => sum + e.amountMyr, 0);

    const ecomIncome = ledger
      .filter((e) => e.division === 'ecommerce' && e.type === 'income' && e.status === 'Paid')
      .reduce((sum, e) => sum + e.amountMyr, 0);
    const ecomExpense = ledger
      .filter((e) => e.division === 'ecommerce' && e.type === 'expense')
      .reduce((sum, e) => sum + e.amountMyr, 0);

    return {
      grossRevenue,
      receivedIncome,
      pendingIncome,
      totalExpenses,
      realisedProfit,
      estimatedProfit,
      creatorProfit: creatorIncome - creatorExpense,
      ecomProfit: ecomIncome - ecomExpense,
    };
  }, [filteredEntries, ledger]);

  function handleAddQuickEntry(e: React.FormEvent) {
    e.preventDefault();
    const numeric = parseFloat(quickAmount);
    if (!quickTitle.trim() || Number.isNaN(numeric) || numeric <= 0) return;

    const newEntry: LedgerEntry = {
      id: `TXN-${String(ledger.length + 1).padStart(3, '0')}`,
      title: quickTitle.trim(),
      division: quickDivision,
      category: quickType === 'income' ? 'Creator / Store Revenue' : 'Operations',
      type: quickType,
      amountMyr: numeric,
      status: quickStatus,
      timeframe,
      dateLabel: '2026-12-10',
    };

    setLedger((prev) => [newEntry, ...prev]);
    setQuickTitle('');
    setQuickAmount('');
  }

  const themeClasses = darkMode
    ? 'bg-slate-950 text-slate-100'
    : 'bg-slate-50 text-slate-900';

  const cardClasses = darkMode
    ? 'bg-slate-900/90 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900';

  const mutedText = darkMode ? 'text-slate-400' : 'text-slate-600';

  return (
    <div className={`min-h-screen pb-24 md:pb-10 transition-colors ${themeClasses}`}>
      {/* Top Command Header */}
      <header
        className={`sticky top-0 z-20 border-b backdrop-blur ${
          darkMode
            ? 'bg-slate-950/90 border-slate-800'
            : 'bg-white/90 border-slate-200'
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span className="text-sm font-bold tracking-wider uppercase">
                CLIP COMMAND
              </span>
              <span className={`text-xs px-2 py-0.5 rounded border ${darkMode ? 'border-slate-700 text-slate-300' : 'border-slate-300 text-slate-700'}`}>
                V2 · RM0
              </span>
            </div>
            <p className={`text-xs ${mutedText}`}>
              Creator &amp; Dropshipping Operating System (MYR)
            </p>
          </div>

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

        {/* Desktop Navigation Bar */}
        <nav className="mx-auto hidden max-w-6xl gap-1 overflow-x-auto px-4 pb-2 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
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
              <span className={`text-xs font-medium mr-1 ${mutedText}`}>View:</span>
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
            <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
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
                <p className={`mt-1 text-[11px] ${mutedText}`}>Not counted as received</p>
              </div>

              <div className={`rounded-xl border p-4 ${cardClasses}`}>
                <p className={`text-xs ${mutedText}`}>Total Expenses</p>
                <p className="mt-1 text-lg font-bold text-rose-400">
                  {formatMyr(metrics.totalExpenses)}
                </p>
                <p className={`mt-1 text-[11px] ${mutedText}`}>Sourcing, tools &amp; ops</p>
              </div>

              <div className={`rounded-xl border p-4 ${cardClasses}`}>
                <p className={`text-xs ${mutedText}`}>Realised Profit</p>
                <p className="mt-1 text-lg font-bold">
                  {formatMyr(metrics.realisedProfit)}
                </p>
                <p className={`mt-1 text-[11px] ${mutedText}`}>
                  Est. Profit: {formatMyr(metrics.estimatedProfit)}
                </p>
              </div>
            </section>

            {/* Division Profit Split */}
            <section className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className={`rounded-xl border p-4 ${cardClasses}`}>
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold">Creator Business Realised Profit</h2>
                  <span className="text-xs font-semibold text-emerald-400">
                    {formatMyr(metrics.creatorProfit)}
                  </span>
                </div>
                <p className={`mt-1 text-xs ${mutedText}`}>
                  Tracks video clipping, Content Rewards, TikTok, Shorts, affiliates &amp; brand deals.
                </p>
              </div>

              <div className={`rounded-xl border p-4 ${cardClasses}`}>
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold">E-commerce Realised Profit</h2>
                  <span className="text-xs font-semibold text-emerald-400">
                    {formatMyr(metrics.ecomProfit)}
                  </span>
                </div>
                <p className={`mt-1 text-xs ${mutedText}`}>
                  Tracks product sourcing, suppliers, order fulfilment, margins &amp; returns.
                </p>
              </div>
            </section>

            {/* Quick Entry & Live Ledger Preview */}
            <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <form
                onSubmit={handleAddQuickEntry}
                className={`rounded-xl border p-4 space-y-3 ${cardClasses}`}
              >
                <h2 className="text-sm font-semibold">Quick Record Entry (MYR)</h2>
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
                  <h2 className="text-sm font-semibold">Recent Activity</h2>
                  <span className={`text-xs ${mutedText}`}>{filteredEntries.length} items</span>
                </div>
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {filteredEntries.map((item) => (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between rounded-lg border p-2.5 text-xs ${
                        darkMode ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50'
                      }`}
                    >
                      <div className="pr-2">
                        <p className="font-medium">{item.title}</p>
                        <p className={mutedText}>
                          {item.division.toUpperCase()} · {item.status} · {item.dateLabel}
                        </p>
                      </div>
                      <span
                        className={`font-semibold whitespace-nowrap ${
                          item.type === 'income' ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {item.type === 'income' ? '+' : '-'}
                        {formatMyr(item.amountMyr)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {activeNav !== 'overview' && (
          <section className={`rounded-xl border p-5 space-y-3 ${cardClasses}`}>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">
                {NAV_ITEMS.find((n) => n.id === activeNav)?.label}
              </h2>
              <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-400">
                Stage 1 Shell Active
              </span>
            </div>
            <p className={`text-sm ${mutedText}`}>
              This module is wired into CLIP COMMAND V2 navigation and state. Dedicated full
              workflows for this section will be built in upcoming roadmap stages without
              simulating unconfigured APIs or background bots.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setActiveNav('overview')}
                className="rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950"
              >
                Back to Overview
              </button>
            </div>
          </section>
        )}
      </main>

      {/* Mobile-First Bottom Navigation for iPhone */}
      <nav
        className={`fixed bottom-0 inset-x-0 z-20 grid grid-cols-4 gap-1 border-t p-1.5 backdrop-blur md:hidden ${
          darkMode
            ? 'bg-slate-950/95 border-slate-800'
            : 'bg-white/95 border-slate-200'
        }`}
      >
        {NAV_ITEMS.slice(0, 4).map((item) => {
          const active = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveNav(item.id)}
              className={`rounded-lg py-1.5 text-[11px] font-medium ${
                active
                  ? 'bg-emerald-500 text-slate-950 font-semibold'
                  : mutedText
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
