import React, { useMemo, useState } from 'react';

export type BusinessDivision = 'creator' | 'ecommerce';

export type PaymentStatus =
  | 'Expected'
  | 'Pending'
  | 'Approved'
  | 'Processing'
  | 'Paid'
  | 'Rejected'
  | 'Cancelled'
  | 'Refunded';

export type EntryKind = 'income' | 'expense';

export const INCOME_CATEGORIES = [
  'Content Rewards',
  'TikTok',
  'YouTube',
  'Affiliate commissions',
  'Sponsorships',
  'Brand deals',
  'Product sales',
  'Dropshipping',
  'Other business income',
] as const;

export const EXPENSE_CATEGORIES = [
  'Product sourcing',
  'Supplier payments',
  'Shipping',
  'Packaging',
  'Platform fees',
  'Payment processing',
  'Advertising',
  'Marketing',
  'Software',
  'Internet',
  'Equipment',
  'Business operations',
  'Returns',
  'Refunds',
  'Other expenses',
] as const;

export interface FinancialRecord {
  id: string;
  entryType: EntryKind;
  division: BusinessDivision;
  category: string;
  sourcePlatform: string;
  referenceCode: string;
  description: string;
  originalCurrency: string;
  originalAmount: number;
  exchangeRateToMyr: number;
  myrAmount: number;
  paymentStatus: PaymentStatus;
  transactionDate: string;
  expectedPaymentDate?: string;
  actualPaymentDate?: string;
  notes?: string;
}

interface FinancialCentreProps {
  records: FinancialRecord[];
  onAddRecord: (record: FinancialRecord) => void;
  onUpdateStatus: (id: string, nextStatus: PaymentStatus) => void;
  darkMode: boolean;
}

function formatMyr(amount: number): string {
  return `RM ${amount.toLocaleString('en-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function escapeCsvCell(value: string | number | undefined): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export const FinancialCentre: React.FC<FinancialCentreProps> = ({
  records,
  onAddRecord,
  onUpdateStatus,
  darkMode,
}) => {
  const [entryType, setEntryType] = useState<EntryKind>('income');
  const [division, setDivision] = useState<BusinessDivision>('creator');
  const [category, setCategory] = useState<string>(INCOME_CATEGORIES[0]);
  const [sourcePlatform, setSourcePlatform] = useState('Content Rewards');
  const [referenceCode, setReferenceCode] = useState('');
  const [description, setDescription] = useState('');
  const [originalCurrency, setOriginalCurrency] = useState('MYR');
  const [originalAmount, setOriginalAmount] = useState('');
  const [exchangeRateToMyr, setExchangeRateToMyr] = useState('1.0');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('Pending');
  const [transactionDate, setTransactionDate] = useState('2026-12-11');
  const [notes, setNotes] = useState('');

  const [filterDivision, setFilterDivision] = useState<'all' | BusinessDivision>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | PaymentStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedQuestion, setSelectedQuestion] = useState<string>('earned_this_month');

  const cardClass = darkMode
    ? 'bg-slate-900/90 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900';
  const boxClass = darkMode
    ? 'bg-slate-950/70 border-slate-800'
    : 'bg-slate-50 border-slate-200';
  const inputClass = darkMode
    ? 'bg-slate-950 border-slate-700 text-white'
    : 'bg-white border-slate-300 text-slate-900';
  const mutedClass = darkMode ? 'text-slate-400' : 'text-slate-600';

  function handleTypeSwitch(nextType: EntryKind) {
    setEntryType(nextType);
    setCategory(nextType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]);
  }

  function handleCurrencySwitch(nextCurrency: string) {
    setOriginalCurrency(nextCurrency);
    if (nextCurrency === 'MYR') {
      setExchangeRateToMyr('1.0');
    } else if (nextCurrency === 'USD') {
      setExchangeRateToMyr('4.40');
    }
  }

  function handleCreateRecord(e: React.FormEvent) {
    e.preventDefault();
    const amt = parseFloat(originalAmount);
    const rate = parseFloat(exchangeRateToMyr);
    if (!description.trim() || Number.isNaN(amt) || amt < 0 || Number.isNaN(rate) || rate <= 0) {
      return;
    }

    const computedMyr = Number((amt * rate).toFixed(2));
    const newRecord: FinancialRecord = {
      id: `FIN-${String(records.length + 1).padStart(3, '0')}`,
      entryType,
      division,
      category,
      sourcePlatform: sourcePlatform.trim() || 'Manual Entry',
      referenceCode: referenceCode.trim() || `REF-${Date.now().toString().slice(-4)}`,
      description: description.trim(),
      originalCurrency,
      originalAmount: amt,
      exchangeRateToMyr: rate,
      myrAmount: computedMyr,
      paymentStatus,
      transactionDate,
      actualPaymentDate: paymentStatus === 'Paid' ? transactionDate : undefined,
      notes: notes.trim() || undefined,
    };

    onAddRecord(newRecord);
    setDescription('');
    setReferenceCode('');
    setOriginalAmount('');
    setNotes('');
  }

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      if (filterDivision !== 'all' && r.division !== filterDivision) return false;
      if (filterStatus !== 'all' && r.paymentStatus !== filterStatus) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          r.description.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          r.sourcePlatform.toLowerCase().includes(q) ||
          r.referenceCode.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [records, filterDivision, filterStatus, searchQuery]);

  const summary = useMemo(() => {
    const scope = filteredRecords;
    const grossRevenue = scope
      .filter((r) => r.entryType === 'income' && r.paymentStatus !== 'Cancelled' && r.paymentStatus !== 'Rejected')
      .reduce((acc, r) => acc + r.myrAmount, 0);

    const receivedIncome = scope
      .filter((r) => r.entryType === 'income' && r.paymentStatus === 'Paid')
      .reduce((acc, r) => acc + r.myrAmount, 0);

    const pendingIncome = scope
      .filter(
        (r) =>
          r.entryType === 'income' &&
          (r.paymentStatus === 'Pending' ||
            r.paymentStatus === 'Expected' ||
            r.paymentStatus === 'Approved' ||
            r.paymentStatus === 'Processing')
      )
      .reduce((acc, r) => acc + r.myrAmount, 0);

    const refundsTotal = scope
      .filter((r) => r.paymentStatus === 'Refunded' || r.category === 'Refunds' || r.category === 'Returns')
      .reduce((acc, r) => acc + r.myrAmount, 0);

    const totalExpenses = scope
      .filter((r) => r.entryType === 'expense' && r.paymentStatus !== 'Cancelled')
      .reduce((acc, r) => acc + r.myrAmount, 0);

    const supplierSpend = records
      .filter(
        (r) =>
          r.entryType === 'expense' &&
          (r.category === 'Supplier payments' || r.category === 'Product sourcing')
      )
      .reduce((acc, r) => acc + r.myrAmount, 0);

    const realisedProfit = receivedIncome - totalExpenses;
    const estimatedProfit = grossRevenue - totalExpenses;

    const creatorPaid = records
      .filter((r) => r.division === 'creator' && r.entryType === 'income' && r.paymentStatus === 'Paid')
      .reduce((acc, r) => acc + r.myrAmount, 0);
    const creatorExp = records
      .filter((r) => r.division === 'creator' && r.entryType === 'expense' && r.paymentStatus !== 'Cancelled')
      .reduce((acc, r) => acc + r.myrAmount, 0);

    const ecomPaid = records
      .filter((r) => r.division === 'ecommerce' && r.entryType === 'income' && r.paymentStatus === 'Paid')
      .reduce((acc, r) => acc + r.myrAmount, 0);
    const ecomExp = records
      .filter((r) => r.division === 'ecommerce' && r.entryType === 'expense' && r.paymentStatus !== 'Cancelled')
      .reduce((acc, r) => acc + r.myrAmount, 0);

    return {
      grossRevenue,
      receivedIncome,
      pendingIncome,
      refundsTotal,
      totalExpenses,
      supplierSpend,
      realisedProfit,
      estimatedProfit,
      creatorRealisedProfit: creatorPaid - creatorExp,
      ecomRealisedProfit: ecomPaid - ecomExp,
    };
  }, [filteredRecords, records]);

  const intelligenceAnswer = useMemo(() => {
    switch (selectedQuestion) {
      case 'pending_total':
        return `Pending & awaiting income across current filter is ${formatMyr(
          summary.pendingIncome
        )}. It is kept separate from realised cash until marked Paid.`;
      case 'supplier_spend':
        return `Recorded supplier sourcing & payments total ${formatMyr(
          summary.supplierSpend
        )} across all entries.`;
      case 'net_profit':
        return `Actual realised profit (Paid income minus recorded expenses) is ${formatMyr(
          summary.realisedProfit
        )}, compared to estimated profit of ${formatMyr(summary.estimatedProfit)}.`;
      case 'better_division':
        if (summary.creatorRealisedProfit === summary.ecomRealisedProfit) {
          return `Both Creator and E-commerce currently show equal realised profit (${formatMyr(
            summary.creatorRealisedProfit
          )}).`;
        }
        return summary.creatorRealisedProfit > summary.ecomRealisedProfit
          ? `Creator Business leads in realised profit at ${formatMyr(
              summary.creatorRealisedProfit
            )} vs. E-commerce at ${formatMyr(summary.ecomRealisedProfit)}.`
          : `E-commerce Business leads in realised profit at ${formatMyr(
              summary.ecomRealisedProfit
            )} vs. Creator at ${formatMyr(summary.creatorRealisedProfit)}.`;
      case 'earned_this_month':
      default:
        return `Received cash income in current view is ${formatMyr(
          summary.receivedIncome
        )} (gross recorded revenue: ${formatMyr(summary.grossRevenue)}).`;
    }
  }, [selectedQuestion, summary]);

  function handleExportCsv() {
    const headers = [
      'ID',
      'Type',
      'Division',
      'Category',
      'Platform',
      'Reference',
      'Description',
      'Original Currency',
      'Original Amount',
      'FX Rate to MYR',
      'MYR Amount',
      'Status',
      'Date',
    ];
    const rows = filteredRecords.map((r) =>
      [
        r.id,
        r.entryType,
        r.division,
        r.category,
        r.sourcePlatform,
        r.referenceCode,
        r.description,
        r.originalCurrency,
        r.originalAmount,
        r.exchangeRateToMyr,
        r.myrAmount,
        r.paymentStatus,
        r.transactionDate,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `clip-command-financial-report-${transactionDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function handlePrintPdfSummary() {
    window.print();
  }

  const previewMyr = useMemo(() => {
    const amt = parseFloat(originalAmount);
    const rate = parseFloat(exchangeRateToMyr);
    if (Number.isNaN(amt) || Number.isNaN(rate)) return 0;
    return Number((amt * rate).toFixed(2));
  }, [originalAmount, exchangeRateToMyr]);

  return (
    <div className="space-y-5">
      {/* Financial Summary Cards */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <div className={`rounded-xl border p-4 ${cardClass}`}>
          <p className={`text-xs ${mutedClass}`}>Received Income</p>
          <p className="mt-1 text-lg font-bold text-emerald-400">
            {formatMyr(summary.receivedIncome)}
          </p>
          <p className={`mt-1 text-[11px] ${mutedClass}`}>Paid cash only</p>
        </div>

        <div className={`rounded-xl border p-4 ${cardClass}`}>
          <p className={`text-xs ${mutedClass}`}>Pending Income</p>
          <p className="mt-1 text-lg font-bold text-amber-400">
            {formatMyr(summary.pendingIncome)}
          </p>
          <p className={`mt-1 text-[11px] ${mutedClass}`}>Not yet received</p>
        </div>

        <div className={`rounded-xl border p-4 ${cardClass}`}>
          <p className={`text-xs ${mutedClass}`}>Total Expenses</p>
          <p className="mt-1 text-lg font-bold text-rose-400">
            {formatMyr(summary.totalExpenses)}
          </p>
          <p className={`mt-1 text-[11px] ${mutedClass}`}>Includes sourcing &amp; ops</p>
        </div>

        <div className={`rounded-xl border p-4 ${cardClass}`}>
          <p className={`text-xs ${mutedClass}`}>Realised Profit</p>
          <p className="mt-1 text-lg font-bold">{formatMyr(summary.realisedProfit)}</p>
          <p className={`mt-1 text-[11px] ${mutedClass}`}>
            Est.: {formatMyr(summary.estimatedProfit)}
          </p>
        </div>

        <div className={`rounded-xl border p-4 col-span-2 sm:col-span-1 ${cardClass}`}>
          <p className={`text-xs ${mutedClass}`}>Returns &amp; Refunds</p>
          <p className="mt-1 text-lg font-bold">{formatMyr(summary.refundsTotal)}</p>
          <p className={`mt-1 text-[11px] ${mutedClass}`}>Tracked separately</p>
        </div>
      </section>

      {/* Division Comparison & Report Exports */}
      <section className={`rounded-xl border p-4 space-y-3 ${cardClass}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold">Financial Centre — Reports &amp; Division Split</h2>
            <p className={`text-xs ${mutedClass}`}>
              Creator Realised: {formatMyr(summary.creatorRealisedProfit)} · E-commerce Realised:{' '}
              {formatMyr(summary.ecomRealisedProfit)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
            >
              Export CSV
            </button>
            <button
              type="button"
              onClick={handlePrintPdfSummary}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${inputClass}`}
            >
              Print / Save PDF
            </button>
          </div>
        </div>
      </section>

      {/* Add Income or Expense with MYR Conversion */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <form onSubmit={handleCreateRecord} className={`rounded-xl border p-4 space-y-3 ${cardClass}`}>
          <h3 className="text-sm font-bold">Record Income / Expense (MYR Conversion)</h3>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Type</label>
              <select
                value={entryType}
                onChange={(e) => handleTypeSwitch(e.target.value as EntryKind)}
                className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
              >
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>

            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Division</label>
              <select
                value={division}
                onChange={(e) => setDivision(e.target.value as BusinessDivision)}
                className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
              >
                <option value="creator">Creator Business</option>
                <option value="ecommerce">E-commerce Business</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
              >
                {(entryType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Payment Status</label>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
              >
                <option value="Expected">Expected</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Processing">Processing</option>
                <option value="Paid">Paid</option>
                <option value="Rejected">Rejected</option>
                <option value="Cancelled">Cancelled</option>
                <option value="Refunded">Refunded</option>
              </select>
            </div>
          </div>

          <div>
            <label className={`block text-xs mb-1 ${mutedClass}`}>Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Whop clipping payout or AliExpress unit"
              className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Currency</label>
              <select
                value={originalCurrency}
                onChange={(e) => handleCurrencySwitch(e.target.value)}
                className={`w-full rounded-lg border px-2.5 py-2 text-xs ${inputClass}`}
              >
                <option value="MYR">MYR</option>
                <option value="USD">USD</option>
                <option value="SGD">SGD</option>
                <option value="CNY">CNY</option>
              </select>
            </div>

            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Amount</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={originalAmount}
                onChange={(e) => setOriginalAmount(e.target.value)}
                placeholder="100.00"
                className={`w-full rounded-lg border px-2.5 py-2 text-xs ${inputClass}`}
              />
            </div>

            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Manual FX → MYR</label>
              <input
                type="number"
                step="0.0001"
                min="0.0001"
                value={exchangeRateToMyr}
                onChange={(e) => setExchangeRateToMyr(e.target.value)}
                className={`w-full rounded-lg border px-2.5 py-2 text-xs ${inputClass}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Platform / Source</label>
              <input
                type="text"
                value={sourcePlatform}
                onChange={(e) => setSourcePlatform(e.target.value)}
                placeholder="TikTok, Whop, Supplier..."
                className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
              />
            </div>

            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Date</label>
              <input
                type="date"
                value={transactionDate}
                onChange={(e) => setTransactionDate(e.target.value)}
                className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
              />
            </div>
          </div>

          <div className={`rounded-lg border px-3 py-2 text-xs flex items-center justify-between ${boxClass}`}>
            <span className={mutedClass}>Converted MYR Value:</span>
            <span className="font-bold text-emerald-400">{formatMyr(previewMyr)}</span>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-emerald-500 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
          >
            Add Financial Record
          </button>
        </form>

        {/* Financial Intelligence + Ledger Table */}
        <div className="space-y-4">
          <div className={`rounded-xl border p-4 space-y-2.5 ${cardClass}`}>
            <h3 className="text-sm font-bold">Financial Intelligence (From Stored Records)</h3>
            <select
              value={selectedQuestion}
              onChange={(e) => setSelectedQuestion(e.target.value)}
              className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
            >
              <option value="earned_this_month">How much received income is in the current view?</option>
              <option value="pending_total">How much money is still pending?</option>
              <option value="supplier_spend">How much did I spend on suppliers &amp; sourcing?</option>
              <option value="net_profit">What is my actual realised profit vs. estimated?</option>
              <option value="better_division">Which business division has higher realised profit?</option>
            </select>
            <p className={`rounded-lg border p-3 text-xs ${boxClass}`}>{intelligenceAnswer}</p>
          </div>

          <div className={`rounded-xl border p-4 space-y-3 ${cardClass}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold">Ledger ({filteredRecords.length})</h3>
              <div className="flex flex-wrap gap-1.5">
                <select
                  value={filterDivision}
                  onChange={(e) => setFilterDivision(e.target.value as 'all' | BusinessDivision)}
                  className={`rounded-md border px-2 py-1 text-xs ${inputClass}`}
                >
                  <option value="all">All Divisions</option>
                  <option value="creator">Creator</option>
                  <option value="ecommerce">E-commerce</option>
                </select>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as 'all' | PaymentStatus)}
                  className={`rounded-md border px-2 py-1 text-xs ${inputClass}`}
                >
                  <option value="all">All Statuses</option>
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                  <option value="Processing">Processing</option>
                  <option value="Refunded">Refunded</option>
                </select>
              </div>
            </div>

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search description, category, platform, reference..."
              className={`w-full rounded-lg border px-3 py-1.5 text-xs ${inputClass}`}
            />

            <div className="space-y-2 max-h-72 overflow-y-auto">
              {filteredRecords.map((rec) => (
                <div
                  key={rec.id}
                  className={`rounded-lg border p-2.5 text-xs flex flex-wrap items-center justify-between gap-2 ${boxClass}`}
                >
                  <div>
                    <p className="font-semibold">{rec.description}</p>
                    <p className={mutedClass}>
                      {rec.id} · {rec.division.toUpperCase()} · {rec.category} · {rec.transactionDate}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-bold ${
                        rec.entryType === 'income' ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {rec.entryType === 'income' ? '+' : '-'}
                      {formatMyr(rec.myrAmount)}
                    </span>
                    <select
                      value={rec.paymentStatus}
                      onChange={(e) =>
                        onUpdateStatus(rec.id, e.target.value as PaymentStatus)
                      }
                      aria-label={`Status for ${rec.description}`}
                      className={`rounded border px-1.5 py-1 text-[11px] ${inputClass}`}
                    >
                      <option value="Expected">Expected</option>
                      <option value="Pending">Pending</option>
                      <option value="Approved">Approved</option>
                      <option value="Processing">Processing</option>
                      <option value="Paid">Paid</option>
                      <option value="Rejected">Rejected</option>
                      <option value="Cancelled">Cancelled</option>
                      <option value="Refunded">Refunded</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
