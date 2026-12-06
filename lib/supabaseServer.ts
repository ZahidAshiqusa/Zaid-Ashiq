import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const PORTFOLIO_TABLE = 'portfolio_state';
export const PORTFOLIO_ROW_ID = 'main';

export function getSupabaseCredentials(
  env: Record<string, string | undefined> = process.env,
): { url: string; key: string } | null {
  const url = env.SUPABASE_URL?.trim();
  const key =
    env.SUPABASE_SERVICE_ROLE_KEY?.trim() || env.SUPABASE_ANON_KEY?.trim();

  if (!url || !key) return null;

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return { url: parsed.origin, key };
  } catch {
    return null;
  }
}

export function isSupabaseConfigured(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return getSupabaseCredentials(env) !== null;
}

export function createSupabaseServerClient(
  env: Record<string, string | undefined> = process.env,
): SupabaseClient | null {
  const creds = getSupabaseCredentials(env);
  if (!creds) return null;

  return createClient(creds.url, creds.key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
