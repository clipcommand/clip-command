export interface AppConfig {
  appName: string;
  version: string;
  currency: 'MYR';
  budgetMode: 'RM0';
  supabaseUrl: string;
  supabaseAnonKey: string;
  isSupabaseConfigured: boolean;
}

export function getAppConfig(): AppConfig {
  const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
  const supabaseAnonKey =
    (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

  return {
    appName: 'CLIP COMMAND',
    version: 'V2',
    currency: 'MYR',
    budgetMode: 'RM0',
    supabaseUrl,
    supabaseAnonKey,
    isSupabaseConfigured: Boolean(supabaseUrl && supabaseAnonKey),
  };
}
