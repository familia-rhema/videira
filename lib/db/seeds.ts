import { createAdminClient } from '@/utils/supabase/admin';
import { isSupabaseDataEnabled } from '@/lib/db/config';
import { inferTemperatura } from '@/lib/temperatura';
import type {
  Seed,
  SeedEvent,
  SeedEventType,
  Temperatura,
} from '@/lib/types/seed';

export { isSupabaseDataEnabled };

type DbSeed = {
  id: string;
  name: string;
  phone: string;
  neighborhood: string | null;
  gender: string | null;
  abordador_id: string;
  regador_id: string;
  temperatura: Temperatura | null;
  presencas_celula: string[] | null;
  confissao_fe_em: string | null;
  rhema_concluido_em: string | null;
  batizado_em: string | null;
  ja_batizado_externo: boolean;
  entrou_celula_em: string | null;
  cell_id: string | null;
  integrado_em: string | null;
  desistiu_em: string | null;
  desistencia_motivo: string | null;
  abordagem_data: string | null;
  abordagem_local: string | null;
  abordagem_tipo: string | null;
  aceitou_jesus: string | null;
  direcionado_celula: boolean | null;
  celula_encaminhada: string | null;
  created_at: string;
  last_advance_at: string;
};

type DbEvent = {
  id: string;
  seed_id: string;
  type: string;
  description: string;
  metadata: Record<string, unknown> | null;
  actor_id: string | null;
  occurred_at: string;
};

function mapSeed(row: DbSeed): Seed {
  const presencasCelula = Array.isArray(row.presencas_celula)
    ? row.presencas_celula.map((d) => String(d).slice(0, 10))
    : [];

  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    neighborhood: row.neighborhood,
    gender: (row.gender as Seed['gender']) ?? null,
    abordadorId: row.abordador_id,
    regadorId: row.regador_id,
    temperatura: inferTemperatura({
      temperatura: row.temperatura,
      presencasCelula,
      entrouCelulaEm: row.entrou_celula_em,
    }),
    presencasCelula,
    confissaoFeEm: row.confissao_fe_em,
    rhemaConcluidoEm: row.rhema_concluido_em,
    batizadoEm: row.batizado_em,
    jaBatizadoExterno: row.ja_batizado_externo,
    entrouCelulaEm: row.entrou_celula_em,
    cellId: row.cell_id,
    integradoEm: row.integrado_em,
    desistiuEm: row.desistiu_em,
    desistenciaMotivo: row.desistencia_motivo,
    abordagemData: row.abordagem_data,
    abordagemLocal: row.abordagem_local,
    abordagemTipo: (row.abordagem_tipo as Seed['abordagemTipo']) ?? null,
    aceitouJesus: (row.aceitou_jesus as Seed['aceitouJesus']) ?? null,
    direcionadoCelula: row.direcionado_celula,
    celulaEncaminhada: row.celula_encaminhada,
    createdAt: row.created_at,
    lastAdvanceAt: row.last_advance_at,
  };
}

function mapEvent(row: DbEvent): SeedEvent {
  return {
    id: row.id,
    seedId: row.seed_id,
    type: row.type as SeedEventType,
    description: row.description,
    metadata: row.metadata ?? undefined,
    actorId: row.actor_id,
    occurredAt: row.occurred_at,
  };
}

export function seedToDbRow(seed: Seed) {
  return {
    id: seed.id,
    name: seed.name,
    phone: seed.phone,
    neighborhood: seed.neighborhood,
    gender: seed.gender,
    abordador_id: seed.abordadorId,
    regador_id: seed.regadorId,
    temperatura: seed.temperatura,
    presencas_celula: seed.presencasCelula,
    confissao_fe_em: seed.confissaoFeEm,
    rhema_concluido_em: seed.rhemaConcluidoEm,
    batizado_em: seed.batizadoEm,
    ja_batizado_externo: seed.jaBatizadoExterno,
    entrou_celula_em: seed.entrouCelulaEm,
    cell_id: seed.cellId,
    integrado_em: seed.integradoEm,
    desistiu_em: seed.desistiuEm,
    desistencia_motivo: seed.desistenciaMotivo,
    abordagem_data: seed.abordagemData,
    abordagem_local: seed.abordagemLocal,
    abordagem_tipo: seed.abordagemTipo,
    aceitou_jesus: seed.aceitouJesus,
    direcionado_celula: seed.direcionadoCelula,
    celula_encaminhada: seed.celulaEncaminhada,
    created_at: seed.createdAt,
    last_advance_at: seed.lastAdvanceAt,
  };
}

export function eventToDbRow(event: SeedEvent) {
  return {
    id: event.id,
    seed_id: event.seedId,
    type: event.type,
    description: event.description,
    metadata: event.metadata ?? null,
    actor_id: event.actorId,
    occurred_at: event.occurredAt,
  };
}

export async function listAllDbSeeds(): Promise<Seed[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from('seeds').select('*');
  if (error) throw new Error(error.message);
  return ((data as DbSeed[] | null) ?? []).map(mapSeed);
}

export async function listAllDbEvents(): Promise<SeedEvent[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from('seed_events').select('*');
  if (error) throw new Error(error.message);
  return ((data as DbEvent[] | null) ?? []).map(mapEvent);
}

export async function replaceDbStore(store: {
  seeds: Seed[];
  events: SeedEvent[];
}): Promise<void> {
  const supabase = createAdminClient();

  if (store.seeds.length > 0) {
    const { error } = await supabase
      .from('seeds')
      .upsert(store.seeds.map(seedToDbRow));
    if (error) throw new Error(error.message);
  }

  if (store.events.length > 0) {
    const { error } = await supabase
      .from('seed_events')
      .upsert(store.events.map(eventToDbRow));
    if (error) throw new Error(error.message);
  }
}

export async function getDbSeedById(id: string): Promise<Seed | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('seeds')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapSeed(data as DbSeed) : null;
}

export async function upsertDbSeed(seed: Seed): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase.from('seeds').upsert(seedToDbRow(seed));
  if (error) throw new Error(error.message);
}

export async function insertDbEvent(event: SeedEvent): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase.from('seed_events').insert(eventToDbRow(event));
  if (error) throw new Error(error.message);
}

export async function listDbEventsForSeed(seedId: string): Promise<SeedEvent[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('seed_events')
    .select('*')
    .eq('seed_id', seedId)
    .order('occurred_at', { ascending: false });
  if (error) throw new Error(error.message);
  return ((data as DbEvent[] | null) ?? []).map(mapEvent);
}

export async function findDbSeedByPhone(phone: string): Promise<Seed | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('seeds')
    .select('*')
    .eq('phone', phone)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapSeed(data as DbSeed) : null;
}

export async function pingDb(): Promise<
  { ok: true; latencyMs: number } | { ok: false; error: string }
> {
  const start = Date.now();
  try {
    const supabase = createAdminClient();
    const { error } = await supabase.from('seeds').select('id').limit(1);
    if (error) return { ok: false, error: error.message };
    return { ok: true, latencyMs: Date.now() - start };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Erro desconhecido',
    };
  }
}

/** Compat: página /dev/db */
export async function listDbSeeds() {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('seeds')
    .select(
      'id, name, phone, neighborhood, abordador_id, regador_id, created_at, last_advance_at',
    )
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
}) {
  const now = new Date().toISOString();
  const seed: Seed = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    phone: input.phone.replace(/\D/g, ''),
    neighborhood: input.neighborhood?.trim() || null,
    gender: null,
    abordadorId: input.abordadorId,
    regadorId: input.abordadorId,
    temperatura: 'frio',
    presencasCelula: [],
    confissaoFeEm: null,
    rhemaConcluidoEm: null,
    batizadoEm: null,
    jaBatizadoExterno: false,
    entrouCelulaEm: null,
    cellId: null,
    integradoEm: null,
    desistiuEm: null,
    desistenciaMotivo: null,
    abordagemData: null,
    abordagemLocal: null,
    abordagemTipo: null,
    aceitouJesus: null,
    direcionadoCelula: null,
    celulaEncaminhada: null,
    createdAt: now,
    lastAdvanceAt: now,
  };

  await upsertDbSeed(seed);
  return seedToDbRow(seed);
}
