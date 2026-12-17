'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { RiArrowDownSLine, RiArrowRightSLine } from '@remixicon/react';
import * as Select from '@/components/ui/select';
import {
  groupSeedsByTemperatura,
  KanbanColumnHeader,
  KANBAN_COLUMNS,
  SeedKanbanCard,
  getRegadorName,
} from '@/components/seeds/seed-kanban-card';
import {
  TEMPERATURA_LABELS,
  TEMPERATURAS,
} from '@/lib/temperatura';
import type { SeedWithHealth, Temperatura, User } from '@/lib/types/seed';

type SeedsKanbanProps = {
  seeds: SeedWithHealth[];
  users: User[];
};

const TEMPERATURA_OPTIONS: Array<{
  value: Temperatura | 'all';
  label: string;
}> = [
  { value: 'all', label: 'Todas as temperaturas' },
  ...TEMPERATURAS.map((value) => ({
    value,
    label: TEMPERATURA_LABELS[value],
  })),
];

export function SeedsKanban({ seeds, users }: SeedsKanbanProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const temperatura = (searchParams.get('temperatura') ?? 'all') as
    | Temperatura
    | 'all';
  const regadorId = searchParams.get('regador') ?? 'all';

  function updateFilter(key: 'temperatura' | 'regador', value: string) {
    const params = new URLSearchParams(searchParams.toString());

    if (value === 'all') {
      params.delete(key);
    } else {
      params.set(key, value);
    }

    const query = params.toString();
    router.push(query ? `/sementes?${query}` : '/sementes');
  }

  const grouped = groupSeedsByTemperatura(seeds);
  const [expanded, setExpanded] = useState<Partial<Record<Temperatura, boolean>>>(
    {},
  );

  return (
    <div className='space-y-4'>
      <div className='flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between'>
        <div>
          <h1 className='text-title-h5 text-text-strong-950'>Sementes</h1>
          <p className='mt-1 text-paragraph-sm text-text-sub-600'>
            Kanban por temperatura — foco na célula.
          </p>
        </div>

        <div className='flex flex-col gap-2 sm:flex-row'>
          <Select.Root
            value={temperatura}
            onValueChange={(value) => updateFilter('temperatura', value)}
          >
            <Select.Trigger className='w-full sm:w-[200px]'>
              <Select.Value />
            </Select.Trigger>
            <Select.Content>
              {TEMPERATURA_OPTIONS.map((option) => (
                <Select.Item key={option.value} value={option.value}>
                  {option.label}
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Root>

          <Select.Root
            value={regadorId}
            onValueChange={(value) => updateFilter('regador', value)}
          >
            <Select.Trigger className='w-full sm:w-[180px]'>
              <Select.Value placeholder='Regador' />
            </Select.Trigger>
            <Select.Content>
              <Select.Item value='all'>Todos os regadores</Select.Item>
              {users.map((user) => (
                <Select.Item key={user.id} value={user.id}>
                  {user.name}
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Root>
        </div>
      </div>

      <div className='flex gap-4 overflow-x-auto pb-2'>
        {KANBAN_COLUMNS.map(
          ({ temperatura: columnTemp, label, headerClass, dotClass, collapsedByDefault }) => {
            const columnSeeds = grouped[columnTemp];
            const isCollapsed =
              expanded[columnTemp] === undefined
                ? Boolean(collapsedByDefault)
                : !expanded[columnTemp];

            return (
              <section
                key={columnTemp}
                className='flex w-[280px] shrink-0 flex-col gap-3'
              >
                <button
                  type='button'
                  className='text-left'
                  onClick={() =>
                    setExpanded((prev) => ({
                      ...prev,
                      [columnTemp]: isCollapsed,
                    }))
                  }
                >
                  <KanbanColumnHeader
                    label={label}
                    count={columnSeeds.length}
                    headerClass={headerClass}
                    dotClass={dotClass}
                    icon={isCollapsed ? RiArrowRightSLine : RiArrowDownSLine}
                  />
                </button>

                {!isCollapsed ? (
                  <div className='flex min-h-[120px] flex-col gap-2 rounded-10 bg-bg-weak-50 p-2'>
                    {columnSeeds.length === 0 ? (
                      <p className='px-2 py-6 text-center text-paragraph-xs text-text-soft-400'>
                        Nenhuma semente
                      </p>
                    ) : (
                      columnSeeds.map((seed) => (
                        <SeedKanbanCard
                          key={seed.id}
                          seed={seed}
                          regadorName={getRegadorName(users, seed.regadorId)}
                        />
                      ))
                    )}
                  </div>
                ) : null}
              </section>
            );
          },
        )}
      </div>
    </div>
  );
}
