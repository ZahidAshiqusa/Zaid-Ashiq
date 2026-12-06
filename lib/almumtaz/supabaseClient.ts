import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cachedAdminClient: SupabaseClient | null = null;
let cachedConfigKey = '';

export interface SupabaseConfigStatus {
  supabaseUrlConfigured: boolean;
  supabaseAnonKeyConfigured: boolean;
  supabaseServiceRoleKeyConfigured: boolean;
  supabaseDbUrlConfigured: boolean;
  clientReady: boolean;
}

function isValidSupabaseUrl(raw: string): boolean {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getSupabaseConfigStatus(): SupabaseConfigStatus {
  const url = String(process.env.SUPABASE_URL || '').trim();
  const anonKey = String(process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_KEY || '').trim();
  const serviceKey = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const dbUrl = String(process.env.SUPABASE_DB_URL || process.env.DATABASE_URL || '').trim();
  const urlValid = isValidSupabaseUrl(url);

  return {
    supabaseUrlConfigured: urlValid,
    supabaseAnonKeyConfigured: Boolean(anonKey),
    supabaseServiceRoleKeyConfigured: Boolean(serviceKey),
    supabaseDbUrlConfigured: /^postgres(ql)?:\/\//i.test(dbUrl),
    clientReady: urlValid && Boolean(serviceKey || anonKey),
  };
}

export function getSupabaseAdminClient(): SupabaseClient | null {
  const url = String(process.env.SUPABASE_URL || '').trim();
  const key = String(
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_KEY || ''
  ).trim();

  if (!isValidSupabaseUrl(url) || !key) {
    return null;
  }

  const nextKey = `${url}::${key.length}`;
  if (cachedAdminClient && cachedConfigKey === nextKey) {
    return cachedAdminClient;
  }

  cachedAdminClient = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
  cachedConfigKey = nextKey;
  return cachedAdminClient;
}
