import { getSupabaseStatus } from './supabase';

export type WorkspaceRole = 'owner' | 'member';

export interface ActiveSession {
  userId: string;
  email: string;
  mode: 'local_rm0' | 'supabase_ready';
  role: WorkspaceRole;
}

/**
 * Resolves the active session for CLIP COMMAND V2.
 * Uses a local RM0 workspace identity until Supabase Auth is configured and signed in.
 */
export function getInitialSession(): ActiveSession {
  const supabase = getSupabaseStatus();

  if (supabase.ready) {
    return {
      userId: 'supabase-pending-signin',
      email: 'configured@supabase.local',
      mode: 'supabase_ready',
      role: 'owner',
    };
  }

  return {
    userId: 'local-rm0-user',
    email: 'local@clipcommand.rm0',
    mode: 'local_rm0',
    role: 'owner',
  };
}
