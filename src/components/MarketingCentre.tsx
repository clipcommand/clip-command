import React, { useMemo, useState } from 'react';
import type { BusinessDivision, FinancialRecord, PaymentStatus } from './FinancialCentre';

export type MarketingCampaignStatus =
  | 'Idea'
  | 'In Production'
  | 'Active'
  | 'Paused'
  | 'Completed';

export type OutreachStage =
  | 'Prospect'
  | 'Contacted'
  | 'Sample / Brief Sent'
  | 'Live'
  | 'Completed';

export interface MarketingCampaignItem {
  id: string;
  name: string;
  division: 'creator' | 'ecommerce';
  channel: string;
  hookAngle: string;
  targetAudience: string;
  allocatedBudgetMyr: number;
  actualSpendMyr: number;
  attributedRevenueMyr: number;
  status: MarketingCampaignStatus;
  notes: string;
}

export interface PartnerOutreachItem {
  id: string;
  partnerName: string;
  handleOrChannel: string;
  division: 'creator' | 'ecommerce';
  terms: string;
  agreedPayoutMyr: number;
  paymentStatus: 'Unpaid' | 'Pending' | 'Paid';
  stage: OutreachStage;
}

interface MarketingCentreProps {
  onAddFinancialRecord: (record: FinancialRecord) => void;
  darkMode: boolean;
}

const INITIAL_CAMPAIGNS: MarketingCampaignItem[] = [
  {
    id: 'MKT-001',
    name: '3-Second Hook Retention Series',
    division: 'creator',
    channel: 'TikTok & YouTube Shorts',
    hookAngle: 'Visual contrast + immediate result in first 2 seconds',
    targetAudience: 'Short-form clip viewers & creators',
    allocatedBudgetMyr: 0,
    actualSpendMyr: 0,
    attributedRevenueMyr: 640.0,
    status: 'Active',
    notes: 'Zero-spend organic testing; log top hooks and reuse pacing.',
  },
  {
    id: 'MKT-002',
    name: 'Clip-On Light Desk Demo Push',
    division: 'ecommerce',
    channel: 'TikTok & Direct Storefront',
    hookAngle: 'Before/after desk lighting comparison on camera',
    targetAudience: 'Home desk & mobile video setup buyers',
    allocatedBudgetMyr: 50.0,
    actualSpendMyr: 0,
    attributedRevenueMyr: 196.0,
    status: 'In Production',
    notes: 'Test organic clips first before spending any promotional budget.',
  },
];

const INITIAL_OUTREACH: PartnerOutreachItem[] = [
  {
    id: 'OUT-001',
    partnerName: 'Aiman Clip Lab',
    handleOrChannel: '@aimanclips · TikTok',
    division: 'creator',
    terms: 'Revenue / clip milestone split per brief',
    agreedPayoutMyr: 120.0,
    paymentStatus: 'Pending',
    stage: 'Live',
  },
  {
    id: 'OUT-002',
    partnerName: 'Nadia Desk Picks',
    handleOrChannel: '@nadiadeskpicks · Reels & TikTok',
    division: 'ecommerce',
    terms: 'Affiliate commission + sample review',
    agreedPayoutMyr: 49.0,
    paymentStatus: 'Unpaid',
    stage: 'Sample / Brief Sent',
  },
];

const RM0_PROMO_CHECKLIST: { id: string; label: string; detail: string }[] = [
  {
    id: 'chk-1',
    label: 'Front-load the hook in the first 1–3 seconds',
    detail: 'Avoid slow intros; pair clear visuals with a sharp opening line.',
  },
  {
    id: 'chk-2',
    label: 'Cross-post native cuts across TikTok, Shorts & Reels',
    detail: 'Keep aspect ratio clean (9:16) and avoid leftover third-party watermarks.',
  },
  {
    id: 'chk-3',
    label: 'Pin high-intent comments & CTA replies',
    detail: 'Answer common questions in pinned comments to turn views into clicks at RM0.',
  },
  {
    id: 'chk-4',
    label: 'Validate organic traction before spending cash',
    detail: 'Confirm unit margin and retention first so RM0 discipline stays intact.',
  },
];

function formatMyr(amount: number): string {
  return `RM ${amount.toLocaleString('en-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export const MarketingCentre: React.FC<MarketingCentreProps> = ({
  onAddFinancialRecord,
  darkMode,
}) => {
  const [campaigns, setCampaigns] = useState<MarketingCampaignItem[]>(INITIAL_CAMPAIGNS);
  const [outreachList, setOutreachList] = useState<PartnerOutreachItem[]>(INITIAL_OUTREACH);
  const [completedChecklist, setCompletedChecklist] = useState<Record<string, boolean>>({
    'chk-1': true,
    'chk-2': true,
    'chk-3': false,
    'chk-4': true,
  });

  const [divisionFilter, setDivisionFilter] = useState<'all' | 'creator' | 'ecommerce'>('all');

  // Campaign Form State
  const [campName, setCampName] = useState('');
  const [campDivision, setCampDivision] = useState<'creator' | 'ecommerce'>('creator');
  const [campChannel, setCampChannel] = useState('TikTok & Shorts');
  const [campHook, setCampHook] = useState('');
  const [campAudience, setCampAudience] = useState('');
  const [campBudget, setCampBudget] = useState('0');
  const [campSpend, setCampSpend] = useState('0');
  const [campStatus, setCampStatus] = useState<MarketingCampaignStatus>('Idea');
  const [campNotes, setCampNotes] = useState('');

  // Outreach Form State
  const [partnerName, setPartnerName] = useState('');
  const [partnerHandle, setPartnerHandle] = useState('');
  const [partnerDivision, setPartnerDivision] = useState<'creator' | 'ecommerce'>('creator');
  const [partnerTerms, setPartnerTerms] = useState('Affiliate / clip share');
  const [partnerPayout, setPartnerPayout] = useState('0');
  const [partnerStage, setPartnerStage] = useState<OutreachStage>('Prospect');

  // Ledger Bridge State
  const [syncType, setSyncType] = useState<'expense' | 'income'>('expense');
  const [syncCategory, setSyncCategory] = useState('Marketing');
  const [syncDesc, setSyncDesc] = useState('');
  const [syncAmount, setSyncAmount] = useState('');
  const [syncStatus, setSyncStatus] = useState<PaymentStatus>('Paid');
  const [syncFeedback, setSyncFeedback] = useState('');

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

  const visibleCampaigns = useMemo(() => {
    return campaigns.filter((c) => divisionFilter === 'all' || c.division === divisionFilter);
  }, [campaigns, divisionFilter]);

  const summary = useMemo(() => {
    const totalAllocated = visibleCampaigns.reduce((sum, c) => sum + c.allocatedBudgetMyr, 0);
    const totalActualSpend = visibleCampaigns.reduce((sum, c) => sum + c.actualSpendMyr, 0);
    const totalAttributedRev = visibleCampaigns.reduce(
      (sum, c) => sum + c.attributedRevenueMyr,
      0
    );
    const activeCount = visibleCampaigns.filter((c) => c.status === 'Active').length;
    return { totalAllocated, totalActualSpend, totalAttributedRev, activeCount };
  }, [visibleCampaigns]);

  function handleCreateCampaign(e: React.FormEvent) {
    e.preventDefault();
    if (!campName.trim()) return;

    const item: MarketingCampaignItem = {
      id: `MKT-${String(campaigns.length + 1).padStart(3, '0')}`,
      name: campName.trim(),
      division: campDivision,
      channel: campChannel.trim() || 'Organic Social',
      hookAngle: campHook.trim() || 'Clear visual hook + value payoff',
      targetAudience: campAudience.trim() || 'Target audience',
      allocatedBudgetMyr: Math.max(0, parseFloat(campBudget) || 0),
      actualSpendMyr: Math.max(0, parseFloat(campSpend) || 0),
      attributedRevenueMyr: 0,
      status: campStatus,
      notes: campNotes.trim() || 'Organic-first campaign plan.',
    };

    setCampaigns((prev) => [item, ...prev]);
    setCampName('');
    setCampHook('');
    setCampAudience('');
    setCampBudget('0');
    setCampSpend('0');
    setCampNotes('');
  }

  function handleUpdateCampaignStatus(id: string, nextStatus: MarketingCampaignStatus) {
    setCampaigns((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: nextStatus } : c))
    );
  }

  function handleCreateOutreach(e: React.FormEvent) {
    e.preventDefault();
    if (!partnerName.trim()) return;

    const item: PartnerOutreachItem = {
      id: `OUT-${String(outreachList.length + 1).padStart(3, '0')}`,
      partnerName: partnerName.trim(),
      handleOrChannel: partnerHandle.trim() || 'Social / Affiliate',
      division: partnerDivision,
      terms: partnerTerms.trim() || 'Agreed collaboration terms',
      agreedPayoutMyr: Math.max(0, parseFloat(partnerPayout) || 0),
      paymentStatus: 'Unpaid',
      stage: partnerStage,
    };

    setOutreachList((prev) => [item, ...prev]);
    setPartnerName('');
    setPartnerHandle('');
    setPartnerPayout('0');
  }

  function handleUpdateOutreachStage(id: string, nextStage: OutreachStage) {
    setOutreachList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, stage: nextStage } : item))
    );
  }

  function handleToggleChecklist(id: string) {
    setCompletedChecklist((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleSyncMarketingRecord(e: React.FormEvent) {
    e.preventDefault();
    const numeric = parseFloat(syncAmount);
    if (!syncDesc.trim() || Number.isNaN(numeric) || numeric <= 0) return;

    const targetDivision: BusinessDivision =
      divisionFilter === 'all' ? 'creator' : divisionFilter;

    const record: FinancialRecord = {
      id: `FIN-MK-${Date.now().toString().slice(-4)}`,
      entryType: syncType,
      division: targetDivision,
      category: syncCategory,
      sourcePlatform: 'Marketing Centre',
      referenceCode: `MK-${Date.now().toString().slice(-4)}`,
      description: syncDesc.trim(),
      originalCurrency: 'MYR',
      originalAmount: Number(numeric.toFixed(2)),
      exchangeRateToMyr: 1.0,
      myrAmount: Number(numeric.toFixed(2)),
      paymentStatus: syncStatus,
      transactionDate: '2026-12-11',
      actualPaymentDate: syncStatus === 'Paid' ? '2026-12-11' : undefined,
    };

    onAddFinancialRecord(record);
    setSyncDesc('');
    setSyncAmount('');
    setSyncFeedback(
      `Synced ${formatMyr(record.myrAmount)} (${record.paymentStatus}) to Financial Centre.`
    );
  }

  return (
    <div className="space-y-5">
      {/* Marketing KPI Strip */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className={`rounded-xl border p-4 ${cardClass}`}>
          <p className={`text-xs ${mutedClass}`}>Active Campaigns</p>
          <p className="mt-1 text-lg font-bold">{summary.activeCount}</p>
          <p className={`mt-1 text-[11px] ${mutedClass}`}>{visibleCampaigns.length} total tracked</p>
        </div>

        <div className={`rounded-xl border p-4 ${cardClass}`}>
          <p className={`text-xs ${mutedClass}`}>Planned Promo Budget</p>
          <p className="mt-1 text-lg font-bold text-amber-400">
            {formatMyr(summary.totalAllocated)}
          </p>
          <p className={`mt-1 text-[11px] ${mutedClass}`}>Not spent cash</p>
        </div>

        <div className={`rounded-xl border p-4 ${cardClass}`}>
          <p className={`text-xs ${mutedClass}`}>Actual Promo Spend</p>
          <p className="mt-1 text-lg font-bold text-rose-400">
            {formatMyr(summary.totalActualSpend)}
          </p>
          <p className={`mt-1 text-[11px] ${mutedClass}`}>Recorded spend only</p>
        </div>

        <div className={`rounded-xl border p-4 ${cardClass}`}>
          <p className={`text-xs ${mutedClass}`}>Tracked Campaign Rev</p>
          <p className="mt-1 text-lg font-bold text-emerald-400">
            {formatMyr(summary.totalAttributedRev)}
          </p>
          <p className={`mt-1 text-[11px] ${mutedClass}`}>Creator &amp; store notes</p>
        </div>
      </section>

      {/* Division Filter & RM0 Checklist */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className={`rounded-xl border p-4 space-y-3 ${cardClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold">Campaigns &amp; Hook Angles</h3>
            <div className="flex gap-1">
              {(['all', 'creator', 'ecommerce'] as const).map((div) => (
                <button
                  key={div}
                  type="button"
                  onClick={() => setDivisionFilter(div)}
                  className={`rounded px-2 py-1 text-[11px] font-medium capitalize ${
                    divisionFilter === div
                      ? 'bg-emerald-500 text-slate-950'
                      : darkMode
                      ? 'bg-slate-800 text-slate-300'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {div === 'all' ? 'All' : div}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {visibleCampaigns.map((camp) => (
              <div key={camp.id} className={`rounded-lg border p-3 text-xs space-y-1.5 ${boxClass}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{camp.name}</p>
                    <p className={mutedClass}>
                      {camp.division.toUpperCase()} · {camp.channel}
                    </p>
                  </div>
                  <select
                    value={camp.status}
                    onChange={(e) =>
                      handleUpdateCampaignStatus(
                        camp.id,
                        e.target.value as MarketingCampaignStatus
                      )
                    }
                    aria-label={`Status for ${camp.name}`}
                    className={`rounded border px-2 py-1 text-[11px] ${inputClass}`}
                  >
                    <option value="Idea">Idea</option>
                    <option value="In Production">In Production</option>
                    <option value="Active">Active</option>
                    <option value="Paused">Paused</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <p className="font-medium">Hook: {camp.hookAngle}</p>
                <p className={mutedClass}>
                  Planned: {formatMyr(camp.allocatedBudgetMyr)} · Spent:{' '}
                  {formatMyr(camp.actualSpendMyr)} · Rev: {formatMyr(camp.attributedRevenueMyr)}
                </p>
                <p className={mutedClass}>{camp.notes}</p>
              </div>
            ))}
          </div>
        </div>

        {/* RM0 Organic Promotion Checklist */}
        <div className={`rounded-xl border p-4 space-y-3 ${cardClass}`}>
          <div>
            <h3 className="text-sm font-bold">RM0 Zero-Budget Promotion Checklist</h3>
            <p className={`text-xs ${mutedClass}`}>
              Build organic reach and verify margin before committing cash to ads.
            </p>
          </div>
          <div className="space-y-2">
            {RM0_PROMO_CHECKLIST.map((item) => {
              const checked = Boolean(completedChecklist[item.id]);
              return (
                <label
                  key={item.id}
                  className={`flex items-start gap-2.5 rounded-lg border p-3 text-xs cursor-pointer ${boxClass}`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => handleToggleChecklist(item.id)}
                    className="mt-0.5 accent-emerald-500"
                  />
                  <div>
                    <p className={`font-semibold ${checked ? 'line-through opacity-75' : ''}`}>
                      {item.label}
                    </p>
                    <p className={mutedClass}>{item.detail}</p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      </section>

      {/* New Campaign Form & Affiliate/Creator Outreach */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <form onSubmit={handleCreateCampaign} className={`rounded-xl border p-4 space-y-3 ${cardClass}`}>
          <h3 className="text-sm font-bold">Plan New Marketing Campaign (MYR)</h3>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={campName}
              onChange={(e) => setCampName(e.target.value)}
              placeholder="Campaign name"
              className={`rounded-lg border px-3 py-2 text-xs ${inputClass}`}
            />
            <select
              value={campDivision}
              onChange={(e) => setCampDivision(e.target.value as 'creator' | 'ecommerce')}
              className={`rounded-lg border px-3 py-2 text-xs ${inputClass}`}
            >
              <option value="creator">Creator</option>
              <option value="ecommerce">E-commerce</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={campChannel}
              onChange={(e) => setCampChannel(e.target.value)}
              placeholder="Channel (TikTok, Shorts, Store)"
              className={`rounded-lg border px-3 py-2 text-xs ${inputClass}`}
            />
            <select
              value={campStatus}
              onChange={(e) => setCampStatus(e.target.value as MarketingCampaignStatus)}
              className={`rounded-lg border px-3 py-2 text-xs ${inputClass}`}
            >
              <option value="Idea">Idea</option>
              <option value="In Production">In Production</option>
              <option value="Active">Active</option>
              <option value="Paused">Paused</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <input
            type="text"
            value={campHook}
            onChange={(e) => setCampHook(e.target.value)}
            placeholder="Primary hook or creative angle"
            className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
          />

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Planned Budget (RM)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={campBudget}
                onChange={(e) => setCampBudget(e.target.value)}
                className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
              />
            </div>
            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Actual Spend (RM)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={campSpend}
                onChange={(e) => setCampSpend(e.target.value)}
                className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
              />
            </div>
          </div>

          <input
            type="text"
            value={campNotes}
            onChange={(e) => setCampNotes(e.target.value)}
            placeholder="Notes or audience details"
            className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
          />

          <button
            type="submit"
            className="w-full rounded-lg bg-emerald-500 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
          >
            Save Campaign
          </button>
        </form>

        {/* Influencer & Affiliate Outreach */}
        <div className={`rounded-xl border p-4 space-y-3 ${cardClass}`}>
          <h3 className="text-sm font-bold">Creator &amp; Affiliate Outreach ({outreachList.length})</h3>
          <div className="space-y-2 max-h-52 overflow-y-auto">
            {outreachList.map((item) => (
              <div key={item.id} className={`rounded-lg border p-2.5 text-xs ${boxClass}`}>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold">
                      {item.partnerName} · <span className={mutedClass}>{item.handleOrChannel}</span>
                    </p>
                    <p className={mutedClass}>
                      {item.terms} · Payout: {formatMyr(item.agreedPayoutMyr)} ({item.paymentStatus})
                    </p>
                  </div>
                  <select
                    value={item.stage}
                    onChange={(e) =>
                      handleUpdateOutreachStage(item.id, e.target.value as OutreachStage)
                    }
                    aria-label={`Stage for ${item.partnerName}`}
                    className={`rounded border px-2 py-1 text-[11px] ${inputClass}`}
                  >
                    <option value="Prospect">Prospect</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Sample / Brief Sent">Sample / Brief Sent</option>
                    <option value="Live">Live</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleCreateOutreach} className="space-y-2 pt-2 border-t border-slate-800/60">
            <p className="text-xs font-semibold">Add Outreach Contact</p>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={partnerName}
                onChange={(e) => setPartnerName(e.target.value)}
                placeholder="Creator / partner name"
                className={`rounded-lg border px-2.5 py-1.5 text-xs ${inputClass}`}
              />
              <input
                type="text"
                value={partnerHandle}
                onChange={(e) => setPartnerHandle(e.target.value)}
                placeholder="@handle or channel"
                className={`rounded-lg border px-2.5 py-1.5 text-xs ${inputClass}`}
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <select
                value={partnerDivision}
                onChange={(e) =>
                  setPartnerDivision(e.target.value as 'creator' | 'ecommerce')
                }
                className={`rounded-lg border px-2 py-1.5 text-xs ${inputClass}`}
              >
                <option value="creator">Creator</option>
                <option value="ecommerce">E-commerce</option>
              </select>
              <input
                type="number"
                step="0.01"
                min="0"
                value={partnerPayout}
                onChange={(e) => setPartnerPayout(e.target.value)}
                placeholder="Payout RM"
                className={`rounded-lg border px-2.5 py-1.5 text-xs ${inputClass}`}
              />
              <select
                value={partnerStage}
                onChange={(e) => setPartnerStage(e.target.value as OutreachStage)}
                className={`rounded-lg border px-2 py-1.5 text-xs ${inputClass}`}
              >
                <option value="Prospect">Prospect</option>
                <option value="Contacted">Contacted</option>
                <option value="Sample / Brief Sent">Sample / Brief Sent</option>
                <option value="Live">Live</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-emerald-500 py-1.5 text-xs font-semibold text-slate-950"
            >
              Add Outreach Record
            </button>
          </form>
        </div>
      </section>

      {/* Sync Marketing Spend / Income to Financial Centre */}
      <form onSubmit={handleSyncMarketingRecord} className={`rounded-xl border p-4 space-y-3 ${cardClass}`}>
        <h3 className="text-sm font-bold">Sync Marketing Spend or Campaign Income to Financial Centre</h3>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
          <select
            value={syncType}
            onChange={(e) => {
              const next = e.target.value as 'expense' | 'income';
              setSyncType(next);
              setSyncCategory(next === 'expense' ? 'Marketing' : 'Sponsorships');
            }}
            className={`rounded-lg border px-2.5 py-2 text-xs ${inputClass}`}
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>

          <select
            value={syncCategory}
            onChange={(e) => setSyncCategory(e.target.value)}
            className={`rounded-lg border px-2.5 py-2 text-xs ${inputClass}`}
          >
            {syncType === 'expense' ? (
              <>
                <option value="Marketing">Marketing</option>
                <option value="Advertising">Advertising</option>
                <option value="Business operations">Business operations</option>
              </>
            ) : (
              <>
                <option value="Sponsorships">Sponsorships</option>
                <option value="Brand deals">Brand deals</option>
                <option value="Affiliate commissions">Affiliate commissions</option>
              </>
            )}
          </select>

          <input
            type="text"
            value={syncDesc}
            onChange={(e) => setSyncDesc(e.target.value)}
            placeholder="Description"
            className={`rounded-lg border px-2.5 py-2 text-xs ${inputClass}`}
          />

          <div className="flex gap-2">
            <input
              type="number"
              step="0.01"
              min="0"
              value={syncAmount}
              onChange={(e) => setSyncAmount(e.target.value)}
              placeholder="Amount RM"
              className={`w-full rounded-lg border px-2.5 py-2 text-xs ${inputClass}`}
            />
            <select
              value={syncStatus}
              onChange={(e) => setSyncStatus(e.target.value as PaymentStatus)}
              className={`rounded-lg border px-2 py-2 text-xs ${inputClass}`}
            >
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
            </select>
          </div>
        </div>
        <button
          type="submit"
          className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
        >
          Send to Financial Centre
        </button>
        {syncFeedback && (
          <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-xs text-emerald-400">
            {syncFeedback}
          </p>
        )}
      </form>
    </div>
  );
};
