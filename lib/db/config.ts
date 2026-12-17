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

/** Chave privilegiada real (service_role legado ou secret nova) + URL. */
export function isSupabaseDataEnabled() {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;

  return Boolean(url && resolveAdminKey());
}
