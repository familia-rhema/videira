import { createAdminClient } from '@/utils/supabase/admin';
import type { User, UserRole } from '@/lib/types/seed';

type DbUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  password_hash: string | null;
  cpf: string | null;
  data_nascimento: string | null;
};

function mapUser(row: DbUser): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email ?? '',
    role: row.role,
    passwordHash: row.password_hash ?? undefined,
    cpf: row.cpf ?? undefined,
    dataNascimento: row.data_nascimento ?? undefined,
  };
}

export async function listDbUsers(): Promise<User[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('users')
    .select('id, name, email, role, password_hash, cpf, data_nascimento')
    .order('name');

  if (error) throw new Error(error.message);
  return (data as DbUser[] | null)?.map(mapUser) ?? [];
}

export async function getDbUserById(id: string): Promise<User | undefined> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('users')
    .select('id, name, email, role, password_hash, cpf, data_nascimento')
    .eq('id', id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapUser(data as DbUser) : undefined;
}

export async function findDbUserByEmail(email: string): Promise<User | undefined> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('users')
    .select('id, name, email, role, password_hash, cpf, data_nascimento')
    .ilike('email', email.trim())
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapUser(data as DbUser) : undefined;
}

export async function findDbUserByCpf(cpf: string): Promise<User | undefined> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('users')
    .select('id, name, email, role, password_hash, cpf, data_nascimento')
    .eq('cpf', cpf)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapUser(data as DbUser) : undefined;
}

export async function insertDbUser(input: Omit<User, 'id'> & { id?: string }): Promise<User> {
  const supabase = createAdminClient();
  const id = input.id ?? crypto.randomUUID();

  const { data, error } = await supabase
    .from('users')
    .insert({
      id,
      name: input.name.trim(),
      email: input.email?.trim() ?? '',
      role: input.role,
      password_hash: input.passwordHash ?? null,
      cpf: input.cpf ?? null,
      data_nascimento: input.dataNascimento ?? null,
    })
    .select('id, name, email, role, password_hash, cpf, data_nascimento')
    .single();

  if (error) throw new Error(error.message);
  return mapUser(data as DbUser);
}

export async function updateDbUserRole(userId: string, role: UserRole): Promise<User> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('users')
    .update({ role })
    .eq('id', userId)
    .select('id, name, email, role, password_hash, cpf, data_nascimento')
    .single();

  if (error) throw new Error(error.message);
  return mapUser(data as DbUser);
}

export function isSupabaseUsersEnabled() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}
