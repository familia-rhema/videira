import type { Temperatura } from '@/lib/types/seed';

export const TEMPERATURAS: Temperatura[] = ['frio', 'morno', 'quente'];

/** Presenças só contam se tiverem pelo menos este intervalo. */
export const PRESENCA_GAP_DIAS = 14;

/** 1–3 = morno; a partir de 4 = quente. */
export const MORNO_MAX = 3;
export const QUENTE_MIN = 4;

export const TEMPERATURA_LABELS: Record<Temperatura, string> = {
  frio: 'Frio',
  morno: 'Morno',
  quente: 'Quente',
};

export const TEMPERATURA_DESCRIPTIONS: Record<Temperatura, string> = {
  frio: 'Ainda não foi à célula',
  morno: '1 a 3 idas (espaçadas)',
  quente: '4+ idas (espaçadas) — frequentador',
};

export const TEMPERATURA_BADGE_COLOR: Record<
  Temperatura,
  'blue' | 'orange' | 'red'
> = {
  frio: 'blue',
  morno: 'orange',
  quente: 'red',
};

export function isTemperatura(value: string): value is Temperatura {
  return TEMPERATURAS.includes(value as Temperatura);
}

function toUtcDay(date: string) {
  const [year, month, day] = date.slice(0, 10).split('-').map(Number);
  return Date.UTC(year, month - 1, day);
}

export function daysBetweenIsoDates(a: string, b: string) {
  return Math.abs(toUtcDay(a) - toUtcDay(b)) / (24 * 60 * 60 * 1000);
}

/**
 * Conta só presenças com ≥14 dias da anterior válida.
 * Assim 3 idas na mesma semana não viram “frequentador”.
 */
export function listValidPresencas(
  dates: string[],
  gapDias: number = PRESENCA_GAP_DIAS,
): string[] {
  const sorted = [...new Set(dates.map((d) => d.slice(0, 10)))].sort();
  const valid: string[] = [];

  for (const date of sorted) {
    const last = valid[valid.length - 1];
    if (!last || daysBetweenIsoDates(last, date) >= gapDias) {
      valid.push(date);
    }
  }

  return valid;
}

export function countValidPresencas(dates: string[]): number {
  return listValidPresencas(dates).length;
}

export function temperaturaFromPresencas(dates: string[]): Temperatura {
  const count = countValidPresencas(dates);
  if (count >= QUENTE_MIN) return 'quente';
  if (count >= 1) return 'morno';
  return 'frio';
}

/** Inferência para seeds antigas sem lista de presenças. */
export function inferTemperatura(seed: {
  entrouCelulaEm?: string | null;
  temperatura?: Temperatura | null;
  presencasCelula?: string[] | null;
}): Temperatura {
  if (Array.isArray(seed.presencasCelula) && seed.presencasCelula.length > 0) {
    return temperaturaFromPresencas(seed.presencasCelula);
  }

  if (seed.temperatura && isTemperatura(seed.temperatura)) {
    return seed.temperatura;
  }

  return seed.entrouCelulaEm ? 'morno' : 'frio';
}

export function nextPresencaEligibleOn(
  dates: string[],
  gapDias: number = PRESENCA_GAP_DIAS,
): string | null {
  const valid = listValidPresencas(dates, gapDias);
  const last = valid[valid.length - 1];
  if (!last) return null;

  const next = new Date(toUtcDay(last) + gapDias * 24 * 60 * 60 * 1000);
  return next.toISOString().slice(0, 10);
}

export function compareSeedsByTemperatura(
  a: { temperatura: Temperatura; lastAdvanceAt: string },
  b: { temperatura: Temperatura; lastAdvanceAt: string },
) {
  const order: Record<Temperatura, number> = { frio: 0, morno: 1, quente: 2 };
  const byTemp = order[a.temperatura] - order[b.temperatura];
  if (byTemp !== 0) return byTemp;
  return (
    new Date(a.lastAdvanceAt).getTime() - new Date(b.lastAdvanceAt).getTime()
  );
}
