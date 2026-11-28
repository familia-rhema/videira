import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import * as Badge from '@/components/ui/badge';
import { DbTestForm } from '@/components/dev/db-test-panel';
import { countDbSeeds, listDbSeeds, pingDb } from '@/lib/db/seeds';

export default async function DevDbPage() {
  const [ping, seeds, total] = await Promise.all([
    pingDb(),
    listDbSeeds(),
    countDbSeeds(),
  ]);

  return (
    <div className='mx-auto max-w-4xl space-y-8 p-6'>
      <header className='space-y-2'>
        <p className='text-subheading-sm uppercase tracking-widest text-text-soft-400'>
          Dev
        </p>
        <h1 className='text-title-h4 text-text-strong-950'>Teste do banco (Supabase)</h1>
        <p className='text-paragraph-sm text-text-sub-600'>
          Página temporária para validar a conexão com Postgres. Os dados aqui vão
          direto para a tabela <code className='text-label-sm'>seeds</code> — ainda
          separada do JSON local usado pelo resto do app.
        </p>
      </header>

      <section className='rounded-16 border border-stroke-soft-200 bg-bg-white-0 p-6'>
        <h2 className='text-label-md text-text-strong-950'>Status da conexão</h2>
        <dl className='mt-4 grid gap-3 sm:grid-cols-3'>
          <div>
            <dt className='text-paragraph-xs text-text-soft-400'>Conexão</dt>
            <dd className='mt-1'>
              <Badge.Root color={ping.ok ? 'green' : 'red'} variant='light'>
                {ping.ok ? 'OK' : 'Falhou'}
              </Badge.Root>
            </dd>
          </div>
          <div>
            <dt className='text-paragraph-xs text-text-soft-400'>Latência</dt>
            <dd className='mt-1 text-paragraph-sm text-text-strong-950'>
              {ping.ok ? `${ping.latencyMs} ms` : '—'}
            </dd>
          </div>
          <div>
            <dt className='text-paragraph-xs text-text-soft-400'>Total de sementes</dt>
            <dd className='mt-1 text-paragraph-sm text-text-strong-950'>{total}</dd>
          </div>
        </dl>
        {!ping.ok ? (
          <p className='mt-4 text-paragraph-sm text-error-base'>
            Erro: {'error' in ping ? ping.error : 'desconhecido'}
          </p>
        ) : null}
      </section>

      <DbTestForm />

      <section className='rounded-16 border border-stroke-soft-200 bg-bg-white-0 p-6'>
        <h2 className='text-label-md text-text-strong-950'>
          Últimas sementes no Postgres
        </h2>
        {seeds.length === 0 ? (
          <p className='mt-4 text-paragraph-sm text-text-sub-600'>
            Nenhuma semente ainda. Use o formulário acima para inserir a primeira.
          </p>
        ) : (
          <ul className='mt-4 divide-y divide-stroke-soft-200'>
            {seeds.map((seed) => (
              <li key={seed.id} className='flex flex-wrap items-center justify-between gap-2 py-3'>
                <div>
                  <p className='text-label-sm text-text-strong-950'>{seed.name}</p>
                  <p className='text-paragraph-xs text-text-soft-400'>
                    {seed.phone}
                    {seed.neighborhood ? ` · ${seed.neighborhood}` : ''}
                  </p>
                </div>
                <time
                  className='text-paragraph-xs text-text-soft-400'
                  dateTime={seed.created_at}
                >
                  {format(parseISO(seed.created_at), "d MMM yyyy 'às' HH:mm", {
                    locale: ptBR,
                  })}
                </time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
