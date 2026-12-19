import type { Outfit } from '../../domain';
import type { Copy } from '../../i18n/es';
import { colorName } from '../../i18n/describe';

// The label describes the combination, never a generated index or a single slot.
export function outfitTitle({ items }: Outfit, t: Copy) {
  const find = (slot: string) => items.find((i) => i.category === slot);
  const hero = find('layer') ?? find('top') ?? find('one-piece') ?? items[0];
  const parts = [
    hero,
    find('bottom') ?? find('one-piece'),
    find('shoes'),
    find('top'),
    find('accessory'),
  ];
  const tones = [
    ...new Set(
      parts.flatMap((i) => i?.colors.slice(0, 1) ?? []).filter(Boolean),
    ),
  ];
  if (tones.length > 1) {
    const first = colorName(t, tones[0]),
      second = colorName(t, tones[1]);
    return t.today.colorPair(
      first.charAt(0).toUpperCase() + first.slice(1),
      second.toLowerCase(),
    );
  }
  if (tones.length && items.length > 1)
    return t.today.singleTone(colorName(t, tones[0]).toLowerCase());
  return hero?.name ?? t.today.title;
}
