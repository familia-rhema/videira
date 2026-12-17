#!/usr/bin/env node
/**
 * Checa se a service role está pronta e se o banco responde.
 * Uso: node scripts/check-supabase.mjs
 */
import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

function loadEnv() {
  const path = resolve(process.cwd(), '.env');
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const i = trimmed.indexOf('=');
    if (i === -1) continue;
    const key = trimmed.slice(0, i);
    let value = trimmed.slice(i + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnv();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log('URL:', url ? 'ok' : 'AUSENTE');
console.log(
  'SERVICE_ROLE_KEY:',
  !key
    ? 'AUSENTE'
    : key.includes('...') || key.length < 20
      ? 'PLACEHOLDER — cole a key real do Dashboard'
      : `ok (${key.length} chars)`,
);

if (!url || !key || key.includes('...') || key.length < 20) {
  console.log('\nComo pegar:');
  console.log('1. https://supabase.com/dashboard → projeto Sporos/Videira');
  console.log('2. Project Settings → API');
  console.log('3. Copiar service_role (secret)');
  console.log('4. Colar no .env:');
  console.log('   SUPABASE_SERVICE_ROLE_KEY="cole_aqui"');
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const { error } = await supabase.from('seeds').select('id').limit(1);
if (error) {
  console.log('\nConexão falhou:', error.message);
  console.log('Se a tabela não existe, rode as migrations em supabase/migrations/');
  process.exit(1);
}

console.log('\nBanco OK — pronto pra migrations / deploy.');
