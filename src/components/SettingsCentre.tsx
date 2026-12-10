import React, { useMemo, useState } from 'react';
import { getInitialSession } from '../lib/auth';
import { getAppConfig } from '../lib/config';
import { getSupabaseStatus } from '../lib/supabase';

interface SettingsCentreProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

const SUPABASE_RLS_CHECKLIST = [
  'Create a free-tier Supabase project and set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
  'Run your SQL schema for financial records, creator items, e-commerce items, AI briefs, and marketing campaigns.',
  'Enable Row Level Security (RLS) on every business table so rows are scoped per authenticated user.',
  'Install @supabase/supabase-js and replace in-memory initial state with authenticated queries when ready for cloud persistence.',
];

export const SettingsCentre: React.FC<SettingsCentreProps> = ({
  darkMode,
  onToggleDarkMode,
}) => {
  const appConfig = useMemo(() => getAppConfig(), []);
  const supabaseStatus = useMemo(() => getSupabaseStatus(), []);
  const initialSession = useMemo(() => getInitialSession(), []);

  const [workspaceName, setWorkspaceName] = useState(appConfig.appName);
  const [defaultDivision, setDefaultDivision] = useState<'all' | 'creator' | 'ecommerce'>('all');
  const [requireApprovalForMoney, setRequireApprovalForMoney] = useState(true);
  const [warnOnPendingProfit, setWarnOnPendingProfit] = useState(true);
  const [savedNotice, setSavedNotice] = useState('');
  const [copiedChecklist, setCopiedChecklist] = useState(false);

  function handleSavePreferences(e: React.FormEvent) {
    e.preventDefault();
    setSavedNotice(
      `Saved local preferences for "${workspaceName.trim() || appConfig.appName}" (${
        appConfig.currency
      } · ${appConfig.budgetMode} · Default: ${defaultDivision}).`
    );
  }

  async function handleCopyChecklist() {
    const text = SUPABASE_RLS_CHECKLIST.map((step, i) => `${i + 1}. ${step}`).join('\n');
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        setCopiedChecklist(true);
        setTimeout(() => setCopiedChecklist(false), 2000);
      }
    } catch {
      setCopiedChecklist(false);
    }
  }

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

  return (
    <div className="space-y-5">
      {/* System Status & Environment Cards */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className={`rounded-xl border p-4 space-y-1.5 text-xs ${cardClass}`}>
          <p className="font-bold">App &amp; Budget Mode</p>
          <p className="text-emerald-400 font-semibold">
            {appConfig.appName} · {appConfig.version}
          </p>
          <p className={mutedClass}>
            Currency: {appConfig.currency} · Budget: {appConfig.budgetMode}
          </p>
          <p className={mutedClass}>
            Built for zero-cost startup workflows with optional SaaS scaling later.
          </p>
        </div>
        <div className={`rounded-xl border p-4 space-y-1.5 text-xs ${cardClass}`}>
          <p className="font-bold">Supabase Connection Status</p>
          <p className="font-semibold text-amber-300">
            {supabaseStatus.urlPreview && supabaseStatus.urlPreview !== 'Not configured'
              ? 'Environment Configured'
              : 'Local / Unconfigured Preview'}
          </p>
          <p className={mutedClass}>{supabaseStatus.message}</p>
          <p className={mutedClass}>Endpoint: {supabaseStatus.urlPreview}</p>
        </div>

        <div className={`rounded-xl border p-4 space-y-1.5 text-xs ${cardClass}`}>
          <p className="font-bold">Session &amp; Security Guardrails</p>
          <p className="font-semibold">
            Mode: {initialSession.mode} ({initialSession.role})
          </p>
          <p className={mutedClass}>
            Never stores social, ad, supplier, or bank passwords in app state.
          </p>
          <p className={mutedClass}>
            Pending/expected payouts stay separated from realised cash profit.
          </p>
        </div>
      </section>

      {/* Workspace & Safety Preferences */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <form onSubmit={handleSavePreferences} className={`rounded-xl border p-4 space-y-3 ${cardClass}`}>
          <h3 className="text-sm font-bold">Workspace &amp; Guardrail Preferences</h3>

          <div>
            <label className={`block text-xs mb-1 ${mutedClass}`}>Workspace Label</label>
            <input
              type="text"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Primary Currency</label>
              <input
                type="text"
                readOnly
                value="MYR (RM)"
                className={`w-full rounded-lg border px-3 py-2 text-xs opacity-80 ${inputClass}`}
              />
            </div>

            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Default Division View</label>
              <select
                value={defaultDivision}
                onChange={(e) =>
                  setDefaultDivision(e.target.value as 'all' | 'creator' | 'ecommerce')
                }
                className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
              >
                <option value="all">Combined</option>
                <option value="creator">Creator</option>
                <option value="ecommerce">E-commerce</option>
              </select>
            </div>
          </div>

          <label className={`flex items-start gap-2.5 rounded-lg border p-3 text-xs cursor-pointer ${boxClass}`}>
            <input
              type="checkbox"
              checked={requireApprovalForMoney}
              onChange={(e) => setRequireApprovalForMoney(e.target.checked)}
              className="mt-0.5 accent-emerald-500"
            />
            <div>
              <p className="font-semibold">Require human approval before money or order actions</p>
              <p className={mutedClass}>
                Prevents autonomous supplier orders, payouts, or ad spend.
              </p>
            </div>
          </label>

          <label className={`flex items-start gap-2.5 rounded-lg border p-3 text-xs cursor-pointer ${boxClass}`}>
            <input
              type="checkbox"
              checked={warnOnPendingProfit}
              onChange={(e) => setWarnOnPendingProfit(e.target.checked)}
              className="mt-0.5 accent-emerald-500"
            />
            <div>
              <p className="font-semibold">Keep pending income out of realised cash profit</p>
              <p className={mutedClass}>
                Ensures only Paid entries count toward received cash.
              </p>
            </div>
          </label>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="submit"
              className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
            >
              Save Preferences
            </button>
            <button
              type="button"
              onClick={onToggleDarkMode}
              className={`rounded-lg border px-3.5 py-2 text-xs font-medium ${
                darkMode
                  ? 'border-slate-700 text-slate-200'
                  : 'border-slate-300 text-slate-800'
              }`}
            >
              Switch to {darkMode ? 'Light' : 'Dark'} Mode
            </button>
          </div>

          {savedNotice && (
            <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-xs text-emerald-400">
              {savedNotice}
            </p>
          )}
        </form>

        {/* Supabase & Multi-User Production Checklist */}
        <div className={`rounded-xl border p-4 space-y-3 ${cardClass}`}>
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold">Supabase &amp; Production Readiness Checklist</h3>
              <p className={`text-xs ${mutedClass}`}>
                Required keys: <code className="font-mono">VITE_SUPABASE_URL</code>,{' '}
                <code className="font-mono">VITE_SUPABASE_ANON_KEY</code>
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyChecklist}
              className="rounded bg-emerald-500/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-400 hover:bg-emerald-500/30"
            >
              {copiedChecklist ? 'Copied' : 'Copy Steps'}
            </button>
          </div>

          <ol className="space-y-2 text-xs list-decimal list-inside">
            {SUPABASE_RLS_CHECKLIST.map((step, index) => (
              <li key={index} className={`rounded-lg border p-2.5 ${boxClass}`}>
                <span className="font-medium">{step}</span>
              </li>
            ))}
          </ol>

          <div className={`rounded-lg border p-3 text-xs space-y-1 ${boxClass}`}>
            <p className="font-semibold">SaaS / Multi-User Note</p>
            <p className={mutedClass}>
              When opening the app to external users or team members, pair Supabase Auth with strict
              per-user RLS policies so each account only reads and writes its own records.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
