'use client';

import { useActionState, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFormStatus } from 'react-dom';
import { RiWhatsappLine } from '@remixicon/react';
import * as Button from '@/components/ui/button';
import * as Hint from '@/components/ui/hint';
import * as Input from '@/components/ui/input';
import * as Label from '@/components/ui/label';
import * as Modal from '@/components/ui/modal';
import { setSituacaoAction, type SimpleActionState } from '@/lib/actions/seeds';
import { registerPresencaCelulaAction } from '@/lib/actions/temperatura';
import { todayIsoDate } from '@/lib/dates';
import { toWhatsAppUrl } from '@/lib/phone';
import type { SeedWithHealth } from '@/lib/types/seed';

const initialState: SimpleActionState = {};

function SubmitButton({
  label,
  pendingLabel,
  variant = 'primary',
}: {
  label: string;
  pendingLabel: string;
  variant?: 'primary' | 'error';
}) {
  const { pending } = useFormStatus();

  return (
    <Button.Root
      type='submit'
      variant={variant}
      mode='filled'
      size='small'
      disabled={pending}
      className='w-full'
    >
      {pending ? pendingLabel : label}
    </Button.Root>
  );
}

export function SeedAcoesPanel({ seed }: { seed: SeedWithHealth }) {
  const router = useRouter();
  const [presencaOpen, setPresencaOpen] = useState(false);
  const [desistenciaOpen, setDesistenciaOpen] = useState(false);
  const [presencaState, presencaAction] = useActionState(
    registerPresencaCelulaAction,
    initialState,
  );
  const [situacaoState, situacaoAction] = useActionState(
    setSituacaoAction,
    initialState,
  );

  useEffect(() => {
    if (presencaState.success) {
      setPresencaOpen(false);
      router.refresh();
    }
  }, [presencaState.success, router]);

  useEffect(() => {
    if (situacaoState.success) {
      setDesistenciaOpen(false);
      router.refresh();
    }
  }, [situacaoState.success, router]);

  const isDesistente = Boolean(seed.desistiuEm);

  return (
    <div className='space-y-3'>
      {presencaState.error && !presencaOpen ? (
        <div className='rounded-10 bg-error-lighter px-3 py-2 text-paragraph-sm text-error-base'>
          {presencaState.error}
        </div>
      ) : null}

      {presencaState.success ? (
        <div className='rounded-10 bg-success-lighter px-3 py-2 text-paragraph-sm text-success-base'>
          {presencaState.success}
        </div>
      ) : null}

      {situacaoState.error ? (
        <div className='rounded-10 bg-error-lighter px-3 py-2 text-paragraph-sm text-error-base'>
          {situacaoState.error}
        </div>
      ) : null}

      <Button.Root
        variant='neutral'
        mode='stroke'
        size='medium'
        className='w-full'
        asChild
      >
        <a
          href={toWhatsAppUrl(seed.phone)}
          target='_blank'
          rel='noopener noreferrer'
        >
          <Button.Icon as={RiWhatsappLine} />
          Conversar no WhatsApp
        </a>
      </Button.Root>

      {!isDesistente ? (
        <>
          <Button.Root
            variant='primary'
            mode='filled'
            size='medium'
            className='w-full'
            onClick={() => setPresencaOpen(true)}
          >
            Registrar presença na célula
          </Button.Root>

          <Button.Root
            variant='error'
            mode='stroke'
            size='medium'
            className='w-full'
            onClick={() => setDesistenciaOpen(true)}
          >
            Registrar desistência
          </Button.Root>
        </>
      ) : (
        <div className='space-y-3'>
          <p className='text-paragraph-sm text-text-sub-600'>
            Desistente
            {seed.desistenciaMotivo ? ` — ${seed.desistenciaMotivo}` : ''}
          </p>
          <form action={situacaoAction}>
            <input type='hidden' name='seedId' value={seed.id} />
            <input type='hidden' name='situacao' value='reativada' />
            <SubmitButton label='Reativar semente' pendingLabel='Reativando...' />
          </form>
        </div>
      )}

      <Modal.Root open={presencaOpen} onOpenChange={setPresencaOpen}>
        <Modal.Content>
          <Modal.Header
            title='Presença na célula'
            description='Data obrigatória. Nome da célula é opcional.'
          />
          <form action={presencaAction}>
            <input type='hidden' name='seedId' value={seed.id} />
            <Modal.Body className='space-y-4'>
              {presencaState.error ? (
                <div className='rounded-10 bg-error-lighter px-3 py-2 text-paragraph-sm text-error-base'>
                  {presencaState.error}
                </div>
              ) : null}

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
              </div>

              <div className='space-y-1'>
                <Label.Root htmlFor='presenca-celula'>
                  Nome da célula (opcional)
                </Label.Root>
                <Input.Root>
                  <Input.Wrapper>
                    <Input.Input
                      id='presenca-celula'
                      name='celulaNome'
                      type='text'
                      placeholder='Ex: Renovo'
                    />
                  </Input.Wrapper>
                </Input.Root>
                <Hint.Root>
                  Só conta se tiver ≥14 dias da última presença válida.
                </Hint.Root>
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button.Root
                type='button'
                variant='neutral'
                mode='ghost'
                size='small'
                onClick={() => setPresencaOpen(false)}
              >
                Cancelar
              </Button.Root>
              <div className='min-w-[140px]'>
                <SubmitButton label='Salvar' pendingLabel='Salvando...' />
              </div>
            </Modal.Footer>
          </form>
        </Modal.Content>
      </Modal.Root>

      <Modal.Root open={desistenciaOpen} onOpenChange={setDesistenciaOpen}>
        <Modal.Content>
          <Modal.Header
            title='Registrar desistência'
            description='A semente sai da lista ativa. Dá pra reativar depois.'
          />
          <form action={situacaoAction}>
            <input type='hidden' name='seedId' value={seed.id} />
            <input type='hidden' name='situacao' value='desistente' />
            <Modal.Body className='space-y-4'>
              <div className='space-y-1'>
                <Label.Root htmlFor='desistencia-motivo'>
                  Motivo (opcional)
                </Label.Root>
                <Input.Root>
                  <Input.Wrapper>
                    <Input.Input
                      id='desistencia-motivo'
                      name='motivo'
                      type='text'
                      placeholder='Ex: mudou de cidade'
                    />
                  </Input.Wrapper>
                </Input.Root>
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button.Root
                type='button'
                variant='neutral'
                mode='ghost'
                size='small'
                onClick={() => setDesistenciaOpen(false)}
              >
                Cancelar
              </Button.Root>
              <div className='min-w-[140px]'>
                <SubmitButton
                  label='Confirmar'
                  pendingLabel='Salvando...'
                  variant='error'
                />
              </div>
            </Modal.Footer>
          </form>
        </Modal.Content>
      </Modal.Root>
    </div>
  );
}
