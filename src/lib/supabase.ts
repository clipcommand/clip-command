import { getAppConfig } from './config';

export interface SupabaseConnectionStatus {
  ready: boolean;
  message: string;
  urlPreview: string;
}

/**
 * Returns the current Supabase configuration status without exposing secret keys
 * or pretending a live database connection exists when credentials are missing.
 */
export function getSupabaseStatus(): SupabaseConnectionStatus {
  const config = getAppConfig();

  if (!config.isSupabaseConfigured) {
    return {
      ready: false,
      message:
        'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY when ready.',
      urlPreview: 'Not configured',
    };
  }

  return {
    ready: true,
    message: 'Supabase environment variables detected.',
    urlPreview: config.supabaseUrl,
  };
}
