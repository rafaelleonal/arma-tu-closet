import type { TryOnErrorCode } from '../../ai/tryOn';
import type { TryOnGarment, TryOnSession, TryOnVariant } from './session';

/** Read-only questions about a fitting-room session; the transitions live in `session.ts`. */

export type GarmentStatus = 'idle' | TryOnVariant['status'];

export function garmentStatus(
  session: TryOnSession,
  key: string,
): GarmentStatus {
  return session.variants[key]?.status ?? 'idle';
}

/** The chosen garments, in the order they were chosen. */
export function selectedGarments(session: TryOnSession): TryOnGarment[] {
  return session.selectedKeys.flatMap((key) => {
    const garment = session.garments.find((item) => item.key === key);
    return garment ? [garment] : [];
  });
}

/** Older results remain in the carousel, never in a new round's progress. */
export function roundGarments(session: TryOnSession) {
  const keys = session.roundKeys ?? session.selectedKeys;
  return selectedGarments(session).filter((g) => keys.includes(g.key));
}

/** Garments whose picture exists, in the order of the rail. Switching among them asks nothing. */
export function readyGarments(session: TryOnSession): TryOnGarment[] {
  return session.garments.filter(
    (garment) => garmentStatus(session, garment.key) === 'ready',
  );
}

export function pendingGarments(session: TryOnSession): TryOnGarment[] {
  return session.garments.filter(
    (garment) => garmentStatus(session, garment.key) === 'pending',
  );
}

/** Chosen garments that still need a request: neither made nor on their way. */
export function garmentsToSend(session: TryOnSession): TryOnGarment[] {
  return selectedGarments(session).filter((garment) => {
    const status = garmentStatus(session, garment.key);
    return status === 'idle' || status === 'failed';
  });
}

/**
 * One operation key per garment to send. A request that timed out, lost its answer or was
 * cancelled keeps its key, so asking again can recover that picture instead of making another.
 */
export function operationsFor(
  session: TryOnSession,
  fresh: () => string,
): Record<string, string> {
  const operations: Record<string, string> = {};
  for (const garment of garmentsToSend(session)) {
    const variant = session.variants[garment.key];
    operations[garment.key] =
      variant?.status === 'failed' && variant.keep
        ? variant.operationId
        : fresh();
  }
  return operations;
}

/** What went wrong with a chosen garment, to say on the confirmation. A cancel says nothing. */
export function sessionError(
  session: TryOnSession,
): TryOnErrorCode | undefined {
  if (session.stage !== 'confirm') return undefined;
  for (const key of session.selectedKeys) {
    const variant = session.variants[key];
    if (variant?.status === 'failed' && variant.code !== 'aborted')
      return variant.code;
  }
  return undefined;
}

/** The picture the comparison shows now, and the garment in it unless it is the original. */
export function shownView(session: TryOnSession): {
  uri?: string;
  simulated: boolean;
  garment?: TryOnGarment;
} {
  const variant = session.variants[session.view];
  if (variant?.status !== 'ready')
    return { uri: session.personUri, simulated: false };
  return {
    uri: variant.imageUri,
    simulated: variant.simulated,
    garment: session.garments.find((garment) => garment.key === session.view),
  };
}

/**
 * Temporary pictures that exist only for this session: the person's photo, garments photographed
 * here and generated results. A closet garment's photo is never one of them.
 */
export function sessionFiles(session: TryOnSession): string[] {
  const files = new Set<string>();
  if (session.personUri) files.add(session.personUri);
  if (session.originalUri) files.add(session.originalUri);
  for (const garment of session.garments)
    // A look borrows its first garment's photo, which may be the closet's: only its parts count.
    for (const part of garment.parts ?? [garment])
      if (!part.itemId && !part.parts) files.add(part.photoUri);
  for (const variant of Object.values(session.variants))
    if (variant.status === 'ready') files.add(variant.imageUri);
  return [...files];
}

export function pendingKey(session: TryOnSession, operationId: string) {
  return Object.keys(session.variants).find((key) => {
    const variant = session.variants[key];
    return variant.status === 'pending' && variant.operationId === operationId;
  });
}

/** A nested fitting borrows photos from its parent; only its own files may be removed. */
export function ownedSessionFiles(
  uris: string[],
  borrowed: ReadonlySet<string>,
): string[] {
  return uris.filter((uri) => !borrowed.has(uri));
}
