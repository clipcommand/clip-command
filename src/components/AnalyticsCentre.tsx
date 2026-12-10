import React, { useMemo, useState } from 'react';
import type { FinancialRecord } from './FinancialCentre';

type AnalyticsDivision = 'all' | 'creator' | 'ecommerce';
type AnalyticsHorizon = 'daily' | 'weekly' | 'monthly' | 'annual';

interface AnalyticsCentreProps {
  records: FinancialRecord[];
  darkMode: boolean;
  initialDivision?: AnalyticsDivision;
  initialTimeframe?: AnalyticsHorizon;
}

interface CategoryBreakdownRow {
  category: string;
  paidIncomeMyr: number;
  pendingIncomeMyr: number;
  expenseMyr: number;
  entryCount: number;
}

function formatMyr(amount: number): string {
  return `RM ${amount.toLocaleString('en-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export const AnalyticsCentre: React.FC<AnalyticsCentreProps> = ({
  records,
  darkMode,
  initialDivision = 'all',
  initialTimeframe = 'monthly',
}) => {
  const [division, setDivision] = useState<AnalyticsDivision>(initialDivision);
  const [horizon, setHorizon] = useState<AnalyticsHorizon>(initialTimeframe);

  const scopedRecords = useMemo(() => {
    return records.filter((r) => division === 'all' || r.division === division);
  }, [records, division]);

  const summary = useMemo(() => {
    const paidIncome = scopedRecords
      .filter((r) => r.entryType === 'income' && r.paymentStatus === 'Paid')
      .reduce((sum, r) => sum + r.myrAmount, 0);

    const pendingIncome = scopedRecords
      .filter(
        (r) =>
          r.entryType === 'income' &&
          (r.paymentStatus === 'Pending' ||
            r.paymentStatus === 'Expected' ||
            r.paymentStatus === 'Approved' ||
            r.paymentStatus === 'Processing')
      )
      .reduce((sum, r) => sum + r.myrAmount, 0);

    const grossRevenue = scopedRecords
      .filter(
        (r) =>
          r.entryType === 'income' &&
          r.paymentStatus !== 'Cancelled' &&
          r.paymentStatus !== 'Rejected'
      )
      .reduce((sum, r) => sum + r.myrAmount, 0);

    const expenses = scopedRecords
      .filter((r) => r.entryType === 'expense' && r.paymentStatus !== 'Cancelled')
      .reduce((sum, r) => sum + r.myrAmount, 0);

    const realisedProfit = paidIncome - expenses;
    const estimatedProfit = grossRevenue - expenses;

    const creatorPaidIncome = records
      .filter(
        (r) =>
          r.division === 'creator' &&
          r.entryType === 'income' &&
          r.paymentStatus === 'Paid'
      )
      .reduce((sum, r) => sum + r.myrAmount, 0);

    const creatorExpenses = records
      .filter(
        (r) =>
          r.division === 'creator' &&
          r.entryType === 'expense' &&
          r.paymentStatus !== 'Cancelled'
      )
      .reduce((sum, r) => sum + r.myrAmount, 0);

    const ecomPaidIncome = records
      .filter(
        (r) =>
          r.division === 'ecommerce' &&
          r.entryType === 'income' &&
          r.paymentStatus === 'Paid'
      )
      .reduce((sum, r) => sum + r.myrAmount, 0);

    const ecomExpenses = records
      .filter(
        (r) =>
          r.division === 'ecommerce' &&
          r.entryType === 'expense' &&
          r.paymentStatus !== 'Cancelled'
      )
      .reduce((sum, r) => sum + r.myrAmount, 0);

    const pendingRatioPct =
      grossRevenue > 0 ? Math.round((pendingIncome / grossRevenue) * 100) : 0;

    return {
      paidIncome,
      pendingIncome,
      grossRevenue,
      expenses,
      realisedProfit,
      estimatedProfit,
      creatorNetCash: creatorPaidIncome - creatorExpenses,
      ecomNetCash: ecomPaidIncome - ecomExpenses,
      pendingRatioPct,
    };
  }, [scopedRecords, records]);

  const categoryRows = useMemo<CategoryBreakdownRow[]>(() => {
    const map = new Map<string, CategoryBreakdownRow>();

    for (const rec of scopedRecords) {
      const existing = map.get(rec.category) ?? {
        category: rec.category,
        paidIncomeMyr: 0,
        pendingIncomeMyr: 0,
        expenseMyr: 0,
        entryCount: 0,
      };

      existing.entryCount += 1;
      if (rec.entryType === 'income') {
        if (rec.paymentStatus === 'Paid') {
          existing.paidIncomeMyr += rec.myrAmount;
        } else if (
          rec.paymentStatus === 'Pending' ||
          rec.paymentStatus === 'Expected' ||
          rec.paymentStatus === 'Approved' ||
          rec.paymentStatus === 'Processing'
        ) {
          existing.pendingIncomeMyr += rec.myrAmount;
        }
      } else if (rec.entryType === 'expense' && rec.paymentStatus !== 'Cancelled') {
        existing.expenseMyr += rec.myrAmount;
      }

      map.set(rec.category, existing);
    }

    return Array.from(map.values()).sort(
      (a, b) => b.paidIncomeMyr + b.expenseMyr - (a.paidIncomeMyr + a.expenseMyr)
    );
  }, [scopedRecords]);

  const maxCategoryVolume = useMemo(() => {
    const peak = categoryRows.reduce(
      (max, row) => Math.max(max, row.paidIncomeMyr, row.pendingIncomeMyr, row.expenseMyr),
      0
    );
    return peak > 0 ? peak : 1;
  }, [categoryRows]);

  const dataWarnings = useMemo(() => {
    const notes: string[] = [];
    if (scopedRecords.length < 5) {
      notes.push(
        `Small sample size (${scopedRecords.length} record${
          scopedRecords.length === 1 ? '' : 's'
        } in current filter): treat trend conclusions as early indicators rather than settled patterns.`
      );
    }
    if (summary.pendingRatioPct >= 25) {
      notes.push(
        `${summary.pendingRatioPct}% of recorded income is still pending/unpaid: Realised Profit excludes pending amounts until funds actually clear.`
      );
    }
    if (summary.expenses === 0 && summary.grossRevenue > 0) {
      notes.push(
        'Zero expenses recorded in this filter: verify supplier, tool, or payout costs so margins are not overstated.'
      );
    }
    return notes;
  }, [scopedRecords.length, summary]);

  const cardClass = darkMode
    ? 'bg-slate-900/90 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900';
  const boxClass = darkMode
    ? 'bg-slate-950/70 border-slate-800'
    : 'bg-slate-50 border-slate-200';
  const mutedClass = darkMode ? 'text-slate-400' : 'text-slate-600';

  return (
    <div className="space-y-5">
      {/* Filter Controls */}
      <section className={`rounded-xl border p-4 ${cardClass}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold">Analytics &amp; Insights (MYR)</h2>
            <p className={`text-xs ${mutedClass}`}>
              Realised cash vs. pending revenue breakdown across Creator and E-commerce.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'creator', 'ecommerce'] as const).map((div) => (
              <button
                key={div}
                type="button"
                onClick={() => setDivision(div)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize ${
                  division === div
                    ? 'bg-emerald-500 text-slate-950'
                    : darkMode
                    ? 'bg-slate-800 text-slate-300'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {div === 'all' ? 'Combined' : div}
              </button>
            ))}

            {(['daily', 'weekly', 'monthly', 'annual'] as const).map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setHorizon(h)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize ${
                  horizon === h
                    ? darkMode
                      ? 'bg-slate-100 text-slate-950'
                      : 'bg-slate-900 text-white'
                    : darkMode
                    ? 'bg-slate-800 text-slate-300'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {h}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Core Metric Cards */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className={`rounded-xl border p-4 ${cardClass}`}>
          <p className={`text-xs ${mutedClass}`}>Paid Income ({horizon})</p>
          <p className="mt-1 text-lg font-bold text-emerald-400">
            {formatMyr(summary.paidIncome)}
          </p>
          <p className={`mt-1 text-[11px] ${mutedClass}`}>Received cash</p>
        </div>

        <div className={`rounded-xl border p-4 ${cardClass}`}>
          <p className={`text-xs ${mutedClass}`}>Pending Income</p>
          <p className="mt-1 text-lg font-bold text-amber-400">
            {formatMyr(summary.pendingIncome)}
          </p>
          <p className={`mt-1 text-[11px] ${mutedClass}`}>{summary.pendingRatioPct}% of gross</p>
        </div>

        <div className={`rounded-xl border p-4 ${cardClass}`}>
          <p className={`text-xs ${mutedClass}`}>Expenses</p>
          <p className="mt-1 text-lg font-bold text-rose-400">{formatMyr(summary.expenses)}</p>
          <p className={`mt-1 text-[11px] ${mutedClass}`}>Recorded costs</p>
        </div>

        <div className={`rounded-xl border p-4 ${cardClass}`}>
          <p className={`text-xs ${mutedClass}`}>Realised Profit</p>
          <p className="mt-1 text-lg font-bold">{formatMyr(summary.realisedProfit)}</p>
          <p className={`mt-1 text-[11px] ${mutedClass}`}>
            Est: {formatMyr(summary.estimatedProfit)}
          </p>
        </div>
      </section>

      {/* Division Comparison & Honest Data Warnings */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className={`rounded-xl border p-4 space-y-3 ${cardClass}`}>
          <h3 className="text-sm font-bold">Creator vs. E-commerce Realised Cash Net</h3>
          <div className="space-y-3 text-xs">
            <div className={`rounded-lg border p-3 ${boxClass}`}>
              <div className="flex justify-between font-semibold">
                <span>Creator Division</span>
                <span className="text-emerald-400">{formatMyr(summary.creatorNetCash)}</span>
              </div>
              <p className={`mt-1 ${mutedClass}`}>
                Paid creator income minus recorded creator expenses.
              </p>
            </div>

            <div className={`rounded-lg border p-3 ${boxClass}`}>
              <div className="flex justify-between font-semibold">
                <span>E-commerce Division</span>
                <span className="text-emerald-400">{formatMyr(summary.ecomNetCash)}</span>
              </div>
              <p className={`mt-1 ${mutedClass}`}>
                Paid store/order income minus recorded e-commerce expenses.
              </p>
            </div>
          </div>
        </div>

        <div className={`rounded-xl border p-4 space-y-3 ${cardClass}`}>
          <h3 className="text-sm font-bold">Data Sufficiency &amp; Accounting Checks</h3>
          {dataWarnings.length === 0 ? (
            <p className={`text-xs ${mutedClass}`}>
              Sample size and cash/pending balance look reasonable for current review.
            </p>
          ) : (
            <ul className="space-y-2 text-xs">
              {dataWarnings.map((note, idx) => (
                <li
                  key={idx}
                  className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-amber-200"
                >
                  {note}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Category Breakdown */}
      <section className={`rounded-xl border p-4 space-y-3 ${cardClass}`}>
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold">Category Breakdown ({scopedRecords.length} entries)</h3>
          <span className={`text-xs ${mutedClass}`}>MYR (`RM`)</span>
        </div>

        {categoryRows.length === 0 ? (
          <p className={`text-xs ${mutedClass}`}>No entries in this division filter yet.</p>
        ) : (
          <div className="space-y-2.5">
            {categoryRows.map((row) => {
              const paidPct = Math.min(
                100,
                Math.round((row.paidIncomeMyr / maxCategoryVolume) * 100)
              );
              const expPct = Math.min(
                100,
                Math.round((row.expenseMyr / maxCategoryVolume) * 100)
              );

              return (
                <div key={row.category} className={`rounded-lg border p-3 text-xs space-y-2 ${boxClass}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold">
                      {row.category}{' '}
                      <span className={mutedClass}>({row.entryCount} entries)</span>
                    </span>
                    <div className="flex flex-wrap gap-3">
                      <span className="text-emerald-400">
                        Paid: {formatMyr(row.paidIncomeMyr)}
                      </span>
                      <span className="text-amber-400">
                        Pending: {formatMyr(row.pendingIncomeMyr)}
                      </span>
                      <span className="text-rose-400">Exp: {formatMyr(row.expenseMyr)}</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="h-1.5 w-full rounded bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-emerald-400"
                        style={{ width: `${paidPct}%` }}
                      />
                    </div>
                    <div className="h-1.5 w-full rounded bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-rose-400"
                        style={{ width: `${expPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
