'use server';

import { revalidatePath } from 'next/cache';
import { getSessionUser } from '@/lib/auth/session';
import { insertDbSeed } from '@/lib/db/seeds';

export type DbTestState = {
  error?: string;
  success?: string;
};

export async function createDbSeedAction(
  _prev: DbTestState,
  formData: FormData,
): Promise<DbTestState> {
  const user = await getSessionUser();
  const name = String(formData.get('name') ?? '').trim();
  const phone = String(formData.get('phone') ?? '').trim();
  const neighborhood = String(formData.get('neighborhood') ?? '').trim();

  if (!name) return { error: 'Nome é obrigatório.' };
  if (!phone) return { error: 'Telefone é obrigatório.' };

  try {
    await insertDbSeed({
      name,
      phone,
      neighborhood: neighborhood || undefined,
      abordadorId: user.id,
    });
    revalidatePath('/dev/db');
    return { success: `Semente "${name}" salva no Postgres.` };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : 'Erro ao salvar no banco.',
    };
  }
}
