import { notFound } from 'next/navigation';
import { listGroupsForMember } from '@/lib/store/groups';
import { isAdmin, isAdminOrLider, isLider } from '@/lib/roles';
import type { GroupFilter, VisibilityGroup } from '@/lib/types/group';
import type { Seed, User } from '@/lib/types/seed';

export { isAdmin, isAdminOrLider, isLider };

/** Chama notFound() (404) quando o usuário não pode acessar áreas de gestão. */
export function requireAdminOrLider(user: User): void {
  if (!isAdminOrLider(user)) {
    notFound();
  }
}

export function requireAdmin(user: User): void {
  if (!isAdmin(user)) {
    notFound();
  }
}

function seedMatchesFilter(seed: Pick<Seed, 'id' | 'neighborhood' | 'gender'>, filter: GroupFilter): boolean {
  switch (filter.type) {
    case 'neighborhood':
      return seed.neighborhood != null && filter.neighborhoods.includes(seed.neighborhood);
    case 'gender':
      return seed.gender != null && filter.genders.includes(seed.gender);
    case 'manual':
      return filter.seedIds.includes(seed.id);
    default:
      return false;
  }
}

function seedMatchesAnyGroup(
  seed: Pick<Seed, 'id' | 'neighborhood' | 'gender'>,
  groups: VisibilityGroup[],
): boolean {
  return groups.some((group) => seedMatchesFilter(seed, group.filter));
}

function seedBelongsToLider(
  seed: Pick<Seed, 'abordadorId' | 'regadorId'>,
  user: User,
): boolean {
  return seed.abordadorId === user.id || seed.regadorId === user.id;
}

/**
 * admin: todas as sementes.
 * lider: só onde foi abordador ou regador (contatos da “escala” dele).
 * voluntario: união dos grupos em que é membro.
 */
export async function listVisibleSeeds<
  T extends Pick<Seed, 'id' | 'neighborhood' | 'gender' | 'abordadorId' | 'regadorId'>,
>(user: User, seeds: T[]): Promise<T[]> {
  if (isAdmin(user)) {
    return seeds;
  }

  if (isLider(user)) {
    return seeds.filter((seed) => seedBelongsToLider(seed, user));
  }

  const groups = await listGroupsForMember(user.id);
  if (groups.length === 0) {
    return [];
  }

  return seeds.filter((seed) => seedMatchesAnyGroup(seed, groups));
}

export async function canAccessSeed(
  user: User,
  seed: Pick<
    Seed,
    'id' | 'neighborhood' | 'gender' | 'abordadorId' | 'regadorId'
  > | null,
): Promise<boolean> {
  if (!seed) {
    return false;
  }

  if (isAdmin(user)) {
    return true;
  }

  if (isLider(user)) {
    return seedBelongsToLider(seed, user);
  }

  const groups = await listGroupsForMember(user.id);
  return seedMatchesAnyGroup(seed, groups);
}

/** Chama notFound() (404) se o usuário tentar acessar uma semente fora do escopo dele. */
export async function requireSeedAccess(
  user: User,
  seed: Pick<
    Seed,
    'id' | 'neighborhood' | 'gender' | 'abordadorId' | 'regadorId'
  > | null,
): Promise<void> {
  const allowed = await canAccessSeed(user, seed);
  if (!allowed) {
    notFound();
  }
}
