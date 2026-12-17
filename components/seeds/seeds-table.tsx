'use client';

import { Fragment } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { RiWhatsappLine } from '@remixicon/react';
import * as CompactButton from '@/components/ui/compact-button';
import * as Select from '@/components/ui/select';
import * as Table from '@/components/ui/table';
import { SeedTemperaturaBadge } from '@/components/seeds/seed-temperatura-badge';
import { formatPhoneDisplay, toWhatsAppUrl } from '@/lib/phone';
import {
  TEMPERATURA_DESCRIPTIONS,
  TEMPERATURA_LABELS,
  TEMPERATURAS,
} from '@/lib/temperatura';
import type { SeedWithHealth, Temperatura, User } from '@/lib/types/seed';

type SeedsTableProps = {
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

function getUserName(users: User[], id: string) {
  return users.find((user) => user.id === id)?.name ?? '—';
}

export function SeedsTable({ seeds, users }: SeedsTableProps) {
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

  return (
    <div className='space-y-4'>
      <div className='flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between'>
        <div>
          <h1 className='text-title-h5 text-text-strong-950'>Sementes</h1>
          <p className='mt-1 text-paragraph-sm text-text-sub-600'>
            Ordenadas por temperatura — frio primeiro.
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

      {seeds.length === 0 ? (
        <div className='rounded-20 border border-dashed border-stroke-soft-200 px-6 py-12 text-center'>
          <p className='text-paragraph-sm text-text-sub-600'>
            Nenhuma semente encontrada com esses filtros.
          </p>
        </div>
      ) : (
        <Table.Root>
          <Table.Header>
            <Table.Row>
              <Table.Head>Semente</Table.Head>
              <Table.Head>Temperatura</Table.Head>
              <Table.Head>Regador</Table.Head>
              <Table.Head>Contato</Table.Head>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {seeds.map((seed, index) => (
              <Fragment key={seed.id}>
                {index > 0 ? <Table.RowDivider /> : null}
                <Table.Row
                  className='cursor-pointer'
                  onClick={() => router.push(`/sementes/${seed.id}`)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      router.push(`/sementes/${seed.id}`);
                    }
                  }}
                  tabIndex={0}
                  role='link'
                >
                  <Table.Cell>
                    <div className='space-y-0.5'>
                      <span className='text-label-sm text-text-strong-950'>
                        {seed.name}
                      </span>
                      {seed.neighborhood ? (
                        <span className='block text-paragraph-xs text-text-soft-400'>
                          {seed.neighborhood}
                        </span>
                      ) : null}
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className='space-y-0.5'>
                      <SeedTemperaturaBadge temperatura={seed.temperatura} />
                      <span className='block text-paragraph-xs text-text-soft-400'>
                        {TEMPERATURA_DESCRIPTIONS[seed.temperatura]}
                      </span>
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <span className='text-paragraph-sm text-text-sub-600'>
                      {getUserName(users, seed.regadorId)}
                    </span>
                  </Table.Cell>
                  <Table.Cell>
                    <div className='flex items-center gap-2'>
                      <span className='font-mono text-paragraph-sm text-text-sub-600'>
                        {formatPhoneDisplay(seed.phone)}
                      </span>
                      <CompactButton.Root
                        variant='stroke'
                        size='medium'
                        aria-label={`WhatsApp de ${seed.name}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          window.open(
                            toWhatsAppUrl(seed.phone),
                            '_blank',
                            'noopener,noreferrer',
                          );
                        }}
                      >
                        <CompactButton.Icon as={RiWhatsappLine} />
                      </CompactButton.Root>
                    </div>
                  </Table.Cell>
                </Table.Row>
              </Fragment>
            ))}
          </Table.Body>
        </Table.Root>
      )}
    </div>
  );
}
