'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import * as Alert from '@/components/ui/alert';
import * as Button from '@/components/ui/button';
import * as Input from '@/components/ui/input';
import * as Label from '@/components/ui/label';
import { createDbSeedAction, type DbTestState } from '@/lib/actions/db-test';

const initialState: DbTestState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button.Root type='submit' disabled={pending}>
      {pending ? 'Salvando…' : 'Inserir no Postgres'}
    </Button.Root>
  );
}

export function DbTestForm() {
  const [state, action] = useActionState(createDbSeedAction, initialState);

  return (
    <form action={action} className='space-y-4 rounded-16 border border-stroke-soft-200 bg-bg-white-0 p-6'>
      <h2 className='text-label-md text-text-strong-950'>Inserir semente de teste</h2>

      {state.error ? (
        <Alert.Root status='error' variant='light' size='small'>
          <Alert.Icon />
          <p>{state.error}</p>
        </Alert.Root>
      ) : null}

      {state.success ? (
        <Alert.Root status='success' variant='light' size='small'>
          <Alert.Icon />
          <p>{state.success}</p>
        </Alert.Root>
      ) : null}

      <div className='grid gap-4 sm:grid-cols-2'>
        <div className='space-y-1.5'>
          <Label.Root htmlFor='name'>Nome</Label.Root>
          <Input.Root>
            <Input.Wrapper>
              <Input.Input id='name' name='name' placeholder='Maria Silva' required />
            </Input.Wrapper>
          </Input.Root>
        </div>
        <div className='space-y-1.5'>
          <Label.Root htmlFor='phone'>Telefone</Label.Root>
          <Input.Root>
            <Input.Wrapper>
              <Input.Input id='phone' name='phone' placeholder='11999998888' required />
            </Input.Wrapper>
          </Input.Root>
        </div>
        <div className='space-y-1.5 sm:col-span-2'>
          <Label.Root htmlFor='neighborhood'>Bairro (opcional)</Label.Root>
          <Input.Root>
            <Input.Wrapper>
              <Input.Input id='neighborhood' name='neighborhood' placeholder='Centro' />
            </Input.Wrapper>
          </Input.Root>
        </div>
      </div>

      <SubmitButton />
    </form>
  );
}
