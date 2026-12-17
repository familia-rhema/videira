import { Suspense } from 'react';
import Link from 'next/link';
import { RiAddLine } from '@remixicon/react';
import * as Button from '@/components/ui/button';
import { SeedsKanban } from '@/components/seeds/seeds-kanban';
import { SeedsTable } from '@/components/seeds/seeds-table';
import { SeedsDesistentesView } from '@/components/seeds/seeds-desistentes-view';
import { SeedsViewToggle, type SeedsView } from '@/components/seeds/seeds-view-toggle';
import { listSeeds } from '@/lib/store/seeds';
import { listUsers } from '@/lib/store/users';
import { getSessionUser } from '@/lib/auth/session';
import { listVisibleSeeds } from '@/lib/access';
import { isTemperatura } from '@/lib/temperatura';
import type { Temperatura } from '@/lib/types/seed';

type SementesPageProps = {
  searchParams: Promise<{
    temperatura?: string;
    regador?: string;
    view?: string;
  }>;
};

const VIEWS: SeedsView[] = ['lista', 'kanban', 'desistentes'];

export default async function SementesPage({ searchParams }: SementesPageProps) {
  const resolvedSearchParams = await searchParams;
  const temperaturaRaw = resolvedSearchParams.temperatura ?? 'all';
  const temperatura: Temperatura | 'all' =
    temperaturaRaw === 'all' || isTemperatura(temperaturaRaw)
      ? (temperaturaRaw as Temperatura | 'all')
      : 'all';
  const regadorId = resolvedSearchParams.regador;
  const view: SeedsView = VIEWS.includes(resolvedSearchParams.view as SeedsView)
    ? (resolvedSearchParams.view as SeedsView)
    : 'lista';

  const [currentUser, allSeeds, users] = await Promise.all([
    getSessionUser(),
    listSeeds({
      temperatura: temperatura === 'all' ? undefined : temperatura,
      regadorId: regadorId && regadorId !== 'all' ? regadorId : undefined,
      situacao: view === 'desistentes' ? 'desistentes' : 'ativas',
    }),
    listUsers(),
  ]);

  const seeds = await listVisibleSeeds(currentUser, allSeeds);

  return (
    <div className='flex h-full flex-col p-4 sm:p-8'>
      <div className='mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
        <Suspense fallback={null}>
          <SeedsViewToggle />
        </Suspense>

        <Button.Root variant='primary' mode='filled' asChild>
          <Link href='/sementes/nova'>
            <Button.Icon as={RiAddLine} />
            Nova semente
          </Link>
        </Button.Root>
      </div>

      <Suspense fallback={<div className='text-paragraph-sm'>Carregando...</div>}>
        {view === 'kanban' ? (
          <SeedsKanban seeds={seeds} users={users} />
        ) : view === 'desistentes' ? (
          <SeedsDesistentesView seeds={seeds} users={users} />
        ) : (
          <SeedsTable seeds={seeds} users={users} />
        )}
      </Suspense>
    </div>
  );
}
