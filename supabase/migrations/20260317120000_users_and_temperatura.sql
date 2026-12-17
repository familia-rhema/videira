-- Usuários (admin/líder = email+senha; voluntário = cpf + data_nascimento)
create table public.users (
  id text primary key,
  name text not null,
  email text not null default '',
  role text not null check (role in ('admin', 'lider', 'voluntario')),
  password_hash text,
  cpf text,
  data_nascimento date,
  created_at timestamptz not null default now()
);

create unique index users_email_unique_idx
  on public.users (lower(email))
  where email <> '';

create unique index users_cpf_unique_idx
  on public.users (cpf)
  where cpf is not null;

alter table public.users enable row level security;

-- App usa service role no server; sem acesso direto via anon
revoke all on public.users from anon, authenticated;
grant select, insert, update, delete on public.users to service_role;

-- IDs de sementes legados (seed-001) são text, não uuid
alter table public.seeds
  alter column id type text using id::text;

alter table public.seeds
  alter column id set default gen_random_uuid()::text;

-- Temperatura / presenças na tabela de sementes
alter table public.seeds
  add column if not exists temperatura text not null default 'frio'
    check (temperatura in ('frio', 'morno', 'quente'));

alter table public.seeds
  add column if not exists presencas_celula date[] not null default '{}';

-- Eventos da linha do tempo
create table if not exists public.seed_events (
  id text primary key default gen_random_uuid()::text,
  seed_id text not null references public.seeds (id) on delete cascade,
  type text not null,
  description text not null,
  metadata jsonb,
  actor_id text,
  occurred_at timestamptz not null default now()
);

create index if not exists seed_events_seed_id_idx
  on public.seed_events (seed_id, occurred_at desc);

alter table public.seed_events enable row level security;

revoke all on public.seed_events from anon, authenticated;
grant select, insert, update, delete on public.seed_events to service_role;
