import React from 'react';
import { appConfig } from '../lib/config';
import { getSupabaseStatus } from '../lib/supabase';

interface SettingsCentreProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export const SettingsCentre: React.FC<SettingsCentreProps> = ({
  darkMode,
  onToggleDarkMode,
}) => {
  const supabaseStatus = getSupabaseStatus();

  const cardClass = darkMode
    ? 'bg-zinc-900 border-zinc-800 text-zinc-100'
    : 'bg-white border-zinc-200 text-zinc-900';

  const mutedClass = darkMode ? 'text-zinc-400' : 'text-zinc-600';

  return (
    <div className="space-y-6">
      <div className={`rounded-2xl border p-5 space-y-4 ${cardClass}`}>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold">{appConfig.appName} Settings</h2>
            <p className={`text-sm ${mutedClass}`}>
              Primary currency: {appConfig.currency} ({appConfig.currencySymbol}) ·
              Initial budget: {appConfig.currencySymbol}
              {appConfig.initialBudget}
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="rounded-xl border border-zinc-700 px-4 py-2 text-sm font-semibold"
          >
            {darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          </button>
        </div>
      </div>

      <div className={`rounded-xl border p-4 space-y-1.5 text-xs ${cardClass}`}>
        <p className="font-bold">Supabase Connection Status</p>
        <p className="font-semibold text-amber-300">
          {appConfig.isSupabaseConfigured
            ? 'Environment Configured'
            : 'Local / Unconfigured Preview'}
        </p>
        <p className={mutedClass}>{supabaseStatus.message}</p>
        <p className={mutedClass}>Endpoint: {supabaseStatus.urlPreview}</p>
      </div>
    </div>
  );
};

export default SettingsCentre;
