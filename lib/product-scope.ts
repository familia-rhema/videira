/**
 * Escopo da versão atual do produto.
 * Features desligadas ficam fora da navegação/UI; código e automações
 * podem continuar existindo para reativar depois.
 */
export const PRODUCT_FEATURES = {
  celulas: false,
  visaoRhema: false,
  batismo: false,
  /** Escopo atual: só criar e gerenciar sementes (temperatura). */
  automacoes: false,
  equipe: false,
} as const;

/** Marcos desligados — consolidação agora é por temperatura (célula). */
export const ACTIVE_MARCO_TYPES = [] as const;

/** Ações de acompanhamento disponíveis nesta versão. */
export const ACTIVE_ACAO_KINDS = [
  'visita',
  'mensagem',
  'ligacao',
  'convite_celula',
  'outro',
] as const;

export function isFeatureEnabled(
  feature: keyof typeof PRODUCT_FEATURES,
): boolean {
  return PRODUCT_FEATURES[feature];
}

export function isMarcoActive(type: string): boolean {
  return (ACTIVE_MARCO_TYPES as readonly string[]).includes(type);
}

export function isAcaoActive(kind: string): boolean {
  return (ACTIVE_ACAO_KINDS as readonly string[]).includes(kind);
}
