import { lookFrom, type TryOnSession, type TryOnGarment } from './session';
import { draftOf, distinctLooks } from './studio';

export type Recalled = { ids: string[]; imageUri: string };
export function restoreResults(
  session: TryOnSession,
  results: Recalled[],
  itemId?: string,
): TryOnSession {
  const variants = { ...session.variants };
  const looks: TryOnGarment[] = [];
  for (const { ids, imageUri } of results) {
    const parts = ids.flatMap(
      (id) => session.garments.find((g) => g.itemId === id) ?? [],
    );
    if (
      !parts.length ||
      parts.length !== ids.length ||
      new Set(ids).size !== ids.length ||
      !imageUri
    )
      continue;
    const look = lookFrom(parts, parts.map((p) => p.name).join(' · '));
    if (
      variants[look.key] ||
      distinctLooks([draftOf(look)], parts)[0]?.key !== look.key
    )
      continue;
    variants[look.key] = {
      status: 'ready',
      simulated: false,
      operationId: 'local:' + looks.length,
      imageUri,
      local: true,
    };
    looks.push(look);
  }
  const first = itemId
    ? looks.find((l) => l.parts?.some((p) => p.itemId === itemId))
    : looks[0];
  const keys = new Set(looks.map((l) => l.key));
  return {
    ...session,
    variants,
    garments: [...looks, ...session.garments.filter((g) => !keys.has(g.key))],
    ...(first
      ? { stage: 'compare', selectedKeys: [first.key], view: first.key }
      : {}),
  };
}
