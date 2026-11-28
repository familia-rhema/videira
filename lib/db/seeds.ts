import { createAdminClient } from '@/utils/supabase/admin';

export type DbSeed = {
  id: string;
  name: string;
  phone: string;
  neighborhood: string | null;
  abordador_id: string;
  regador_id: string;
  created_at: string;
  last_advance_at: string;
};

export async function listDbSeeds(): Promise<DbSeed[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('seeds')
    .select('id, name, phone, neighborhood, abordador_id, regador_id, created_at, last_advance_at')
    .order('created_at', { ascending: false })
    .limit(20);

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function countDbSeeds(): Promise<number> {
  const supabase = createAdminClient();
  const { count, error } = await supabase
    .from('seeds')
    .select('*', { count: 'exact', head: true });

  if (error) throw new Error(error.message);
  return count ?? 0;
}

export async function insertDbSeed(input: {
  name: string;
  phone: string;
  neighborhood?: string;
  abordadorId: string;
}): Promise<DbSeed> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('seeds')
    .insert({
      name: input.name.trim(),
      phone: input.phone.replace(/\D/g, ''),
      neighborhood: input.neighborhood?.trim() || null,
      abordador_id: input.abordadorId,
      regador_id: input.abordadorId,
    })
    .select('id, name, phone, neighborhood, abordador_id, regador_id, created_at, last_advance_at')
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function pingDb(): Promise<{ ok: true; latencyMs: number } | { ok: false; error: string }> {
  const start = Date.now();
  try {
    const supabase = createAdminClient();
    const { error } = await supabase.from('seeds').select('id').limit(1);
    if (error) return { ok: false, error: error.message };
    return { ok: true, latencyMs: Date.now() - start };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Erro desconhecido' };
  }
}
