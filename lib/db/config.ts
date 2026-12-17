/** Service role real (não placeholder) + URL pública. */
export function isSupabaseDataEnabled() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  return Boolean(
    url &&
      key &&
      key.length > 20 &&
      !key.includes('...') &&
      !key.includes('[SENS'),
  );
}
