const viteEnv = (
  import.meta as unknown as { env?: Record<string, string | undefined> }
).env;

export const appConfig = {
  appName: 'CLIP COMMAND V2',
  currency: 'MYR',
  currencySymbol: 'RM',
  initialBudget: 0,
  supabaseUrl: viteEnv?.VITE_SUPABASE_URL ?? '',
  supabaseAnonKey: viteEnv?.VITE_SUPABASE_ANON_KEY ?? '',
  isSupabaseConfigured: Boolean(
    viteEnv?.VITE_SUPABASE_URL && viteEnv?.VITE_SUPABASE_ANON_KEY
  ),  
  version: '1.0.0',
  budgetMode: 'monthly',
};

export function getAppConfig() {
  return appConfig;
}

export default appConfig;
