-- Tabela principal de sementes (primeiro passo da migração JSON → Postgres)
create table public.seeds (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  neighborhood text,
  gender text check (gender in ('masculino', 'feminino', 'outro')),
  abordador_id text not null,
  regador_id text not null,
  confissao_fe_em date,
  rhema_concluido_em date,
  batizado_em date,
  ja_batizado_externo boolean not null default false,
  entrou_celula_em date,
  cell_id text,
  integrado_em date,
  desistiu_em date,
  desistencia_motivo text,
  abordagem_data date,
  abordagem_local text,
  abordagem_tipo text check (abordagem_tipo in ('criativa', 'direta')),
  aceitou_jesus text check (aceitou_jesus in ('sim', 'nao', 'ja_cristao')),
  direcionado_celula boolean,
  celula_encaminhada text,
  created_at timestamptz not null default now(),
  last_advance_at timestamptz not null default now()
);

create index seeds_phone_idx on public.seeds (phone);
create index seeds_regador_id_idx on public.seeds (regador_id);
create index seeds_desistiu_em_idx on public.seeds (desistiu_em) where desistiu_em is null;

alter table public.seeds enable row level security;

grant select, insert, update, delete on public.seeds to authenticated;
grant select on public.seeds to anon;

-- Políticas permissivas por enquanto (auth Supabase ainda não integrado)
create policy "seeds_select_all" on public.seeds
  for select to authenticated, anon using (true);

create policy "seeds_insert_authenticated" on public.seeds
  for insert to authenticated with check (true);

create policy "seeds_update_authenticated" on public.seeds
  for update to authenticated
  using (true)
  with check (true);

create policy "seeds_delete_authenticated" on public.seeds
  for delete to authenticated using (true);
