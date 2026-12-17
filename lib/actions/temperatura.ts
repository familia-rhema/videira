'use server';

import { revalidatePath } from 'next/cache';
import { getSessionUser } from '@/lib/auth/session';
import { registerPresencaCelula } from '@/lib/store/seeds';
import type { SimpleActionState } from '@/lib/actions/seeds';
import { TEMPERATURA_LABELS } from '@/lib/temperatura';

export async function registerPresencaCelulaAction(
  _prevState: SimpleActionState,
  formData: FormData,
): Promise<SimpleActionState> {
  const seedId = String(formData.get('seedId') ?? '').trim();
  const date = String(formData.get('date') ?? '').trim();
  const celulaNome = String(formData.get('celulaNome') ?? '').trim();

  if (!seedId || !date) {
    return { error: 'Informe a data da presença.' };
  }

  try {
    const currentUser = await getSessionUser();
    const result = await registerPresencaCelula({
      seedId,
      date,
      actorId: currentUser.id,
      celulaNome: celulaNome || undefined,
    });

    revalidatePath(`/sementes/${seedId}`);
    revalidatePath('/sementes');

    return {
      success: `Presença #${result.validCount} registrada — ${TEMPERATURA_LABELS[result.seed.temperatura]}.`,
    };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : 'Não foi possível registrar a presença.',
    };
  }
}
