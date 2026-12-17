import { createClient } from '@supabase/supabase-js';

function resolveAdminKey() {
  const candidates = [
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    process.env.SUPABASE_SECRET_KEY,
  ];

  return candidates.find(
    (key) =>
      Boolean(key) &&
      key!.length > 20 &&
      !key!.includes('...') &&
      !key!.includes('[SENS'),
  );
}

/** Cliente privilegiado — só usar em Server Actions / Route Handlers. */
export function createAdminClient() {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = resolveAdminKey();

  if (!url || !key) {
    throw new Error(
      'Supabase admin: falta URL ou chave (SUPABASE_SERVICE_ROLE_KEY / SUPABASE_SECRET_KEY).',
    );
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
