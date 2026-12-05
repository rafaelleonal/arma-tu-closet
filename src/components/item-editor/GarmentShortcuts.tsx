import React from 'react';
import { canTryOn, type WardrobeItem } from '../../domain';
import { useCopy } from '../../i18n';
import { Button } from '../ui';

/**
 * Where a saved garment can go from its detail: outfits around it, and the fitting room when it
 * is a layer with its own photo. Offered only while the form has no changes to lose.
 */
export function GarmentShortcuts({
  item,
  onCombine,
  onTryOn,
  onLeave,
  onClose,
}: {
  item: WardrobeItem;
  onCombine?: (item: WardrobeItem) => void;
  /** Present when this build has the fitting room. */
  onTryOn?: (item: WardrobeItem) => void;
  /** Stops what the editor still has running before leaving it. */
  onLeave: () => void;
  onClose: () => void;
}) {
  const t = useCopy();
  return (
    <>
      {onCombine ? (
        <Button
          secondary
          label={t.combine.title}
          onPress={() => {
            onLeave();
            onClose();
            onCombine(item);
          }}
          style={{ marginTop: 16 }}
        />
      ) : null}
      {onTryOn && canTryOn(item) ? (
        <Button
          secondary
          label={t.tryOn.seeOnMe}
          onPress={() => {
            onLeave();
            onTryOn(item);
          }}
          style={{ marginTop: onCombine ? 8 : 16 }}
        />
      ) : null}
    </>
  );
}
