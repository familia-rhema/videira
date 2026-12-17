import * as Badge from '@/components/ui/badge';
import {
  TEMPERATURA_BADGE_COLOR,
  TEMPERATURA_DESCRIPTIONS,
  TEMPERATURA_LABELS,
} from '@/lib/temperatura';
import type { Temperatura } from '@/lib/types/seed';
import { cn } from '@/utils/cn';

type SeedTemperaturaBadgeProps = {
  temperatura: Temperatura;
  showDescription?: boolean;
  className?: string;
};

export function SeedTemperaturaBadge({
  temperatura,
  showDescription = false,
  className,
}: SeedTemperaturaBadgeProps) {
  const label = showDescription
    ? `${TEMPERATURA_LABELS[temperatura]} · ${TEMPERATURA_DESCRIPTIONS[temperatura]}`
    : TEMPERATURA_LABELS[temperatura];

  return (
    <Badge.Root
      size='medium'
      variant='light'
      color={TEMPERATURA_BADGE_COLOR[temperatura]}
      className={cn(className)}
    >
      {label}
    </Badge.Root>
  );
}
