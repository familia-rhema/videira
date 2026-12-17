'use client';

import { useActionState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFormStatus } from 'react-dom';
import * as Button from '@/components/ui/button';
import * as Hint from '@/components/ui/hint';
import * as Input from '@/components/ui/input';
import * as Label from '@/components/ui/label';
import { SeedTemperaturaBadge } from '@/components/seeds/seed-temperatura-badge';
import { registerPresencaCelulaAction } from '@/lib/actions/temperatura';
import type { SimpleActionState } from '@/lib/actions/seeds';
import { todayIsoDate } from '@/lib/dates';
import {
  countValidPresencas,
  MORNO_MAX,
  nextPresencaEligibleOn,
  PRESENCA_GAP_DIAS,
  QUENTE_MIN,
  TEMPERATURA_DESCRIPTIONS,
} from '@/lib/temperatura';
import type { SeedWithHealth } from '@/lib/types/seed';

const initialState: SimpleActionState = {};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button.Root
      type='submit'
      variant='primary'
      mode='filled'
      size='small'
      disabled={pending}
      className='w-full'
    >
      {pending ? 'Salvando...' : 'Registrar presença na célula'}
    </Button.Root>
  );
}

export function SeedTemperaturaPanel({ seed }: { seed: SeedWithHealth }) {
  const router = useRouter();
  const [state, formAction] = useActionState(
    registerPresencaCelulaAction,
    initialState,
  );

  useEffect(() => {
    if (state.success) {
      router.refresh();
    }
  }, [state.success, router]);

  const validCount = countValidPresencas(seed.presencasCelula ?? []);
  const nextEligible = nextPresencaEligibleOn(seed.presencasCelula ?? []);

  return (
    <div className='space-y-4 rounded-20 border border-stroke-soft-200 bg-bg-weak-50 p-5'>
      <div className='flex items-start justify-between gap-3'>
        <div>
          <h2 className='text-label-sm text-text-strong-950'>Temperatura</h2>
          <p className='mt-1 text-paragraph-sm text-text-sub-600'>
            Sobe com idas à célula espaçadas de {PRESENCA_GAP_DIAS} dias.
          </p>
        </div>
        <SeedTemperaturaBadge temperatura={seed.temperatura} />
      </div>

      <div className='rounded-10 border border-stroke-soft-200 bg-bg-white-0 px-3 py-2'>
        <p className='text-label-sm text-text-strong-950'>
          {validCount} presença{validCount === 1 ? '' : 's'} válida
          {validCount === 1 ? '' : 's'}
        </p>
        <p className='mt-1 text-paragraph-xs text-text-sub-600'>
          Morno: 1–{MORNO_MAX} · Quente: {QUENTE_MIN}+ ·{' '}
          {TEMPERATURA_DESCRIPTIONS[seed.temperatura]}
        </p>
        {nextEligible ? (
          <p className='mt-1 text-paragraph-xs text-text-soft-400'>
            Próxima que conta: a partir de{' '}
            {nextEligible.split('-').reverse().join('/')}
          </p>
        ) : null}
      </div>

      {state.error ? (
        <div className='rounded-10 bg-error-lighter px-3 py-2 text-paragraph-sm text-error-base'>
          {state.error}
        </div>
      ) : null}

      {state.success ? (
        <div className='rounded-10 bg-success-lighter px-3 py-2 text-paragraph-sm text-success-base'>
          {state.success}
        </div>
      ) : null}

      <form action={formAction} className='space-y-3'>
        <input type='hidden' name='seedId' value={seed.id} />
        <div className='space-y-1'>
          <Label.Root htmlFor='presenca-date'>Data da presença</Label.Root>
          <Input.Root>
            <Input.Wrapper>
              <Input.Input
                id='presenca-date'
                name='date'
                type='date'
                defaultValue={todayIsoDate()}
                max={todayIsoDate()}
                required
              />
            </Input.Wrapper>
          </Input.Root>
          <Hint.Root>
            Só conta se tiver ≥{PRESENCA_GAP_DIAS} dias da última válida — senão
            parece frequentador sem ser.
          </Hint.Root>
        </div>
        <SubmitButton />
      </form>
    </div>
  );
}
