import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import type { Category, Outfit, WardrobeItem } from '../../domain';
import { useCopy } from '../../i18n';
import { useUI } from '../ui';
import { ShelfGrid } from './ShelfGrid';
import { WardrobeIcon } from '../WardrobeIcon';
import { ShowcaseGrid } from './ShowcaseGrid';
import { OutfitCollage } from '../OutfitCollage';
import { shelfGroups } from './shelfGroups';

type ViewKey = 'items' | 'saved' | Category;
type Props = {
  items: WardrobeItem[];
  saved: Outfit[];
  onOpen: (outfit: Outfit) => void;
  onEdit: (item: WardrobeItem) => void;
  onTryOn?: () => void;
};
export function Shelves({ items, saved, onOpen, onEdit, onTryOn }: Props) {
  const t = useCopy(),
    c = t.closet;
  const { palette: p, s } = useUI();
  const [view, set] = useState<ViewKey>('items');
  const groups = shelfGroups(items);
  const category = groups.find((g) => g.category === view);
  if (category)
    return (
      <>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.common.back}
          onPress={() => set('items')}
          style={{
            flexDirection: 'row',
            gap: 8,
            alignItems: 'center',
            minHeight: 44,
            marginBottom: 10,
          }}
        >
          <WardrobeIcon name="back" color={p.ink} />
          <Text style={{ fontSize: 17, fontWeight: '600', color: p.ink }}>
            {t.categories[category.category]} · {category.items.length}
          </Text>
        </Pressable>
        <ShowcaseGrid
          items={category.items}
          labelFor={(i) => c.edit(i.name)}
          onPress={onEdit}
        />
      </>
    );
  const outfits = view === 'saved';
  return (
    <>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          borderRadius: 28,
          padding: 3,
          backgroundColor: p.art,
          marginBottom: 14,
        }}
      >
        {(
          [
            ['items', c.garments, items.length],
            ['saved', c.outfits, saved.length],
            ...(onTryOn
              ? [['mirror', t.tryOn.mirror, undefined] as const]
              : []),
          ] as const
        ).map(([key, label, total]) => {
          const active =
            (key === 'items' && !outfits) || (key === 'saved' && outfits);
          return (
            <Pressable
              key={key}
              accessibilityRole={key === 'mirror' ? 'button' : 'tab'}
              accessibilityState={{ selected: active }}
              onPress={() => (key === 'mirror' ? onTryOn?.() : set(key))}
              style={{
                flex: 1,
                backgroundColor: active ? p.white : 'transparent',
                borderRadius: 24,
                flexDirection: 'row',
                gap: 4,
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: 44,
                paddingHorizontal: 3,
              }}
            >
              {key === 'mirror' && (
                <WardrobeIcon name="mirror" size={15} color={p.ink} />
              )}
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: active ? '700' : '500',
                  color: active ? p.ink : p.muted,
                  flexShrink: 1,
                  textAlign: 'center',
                }}
              >
                {label}
              </Text>
              {total !== undefined && (
                <Text
                  style={{ fontSize: 12, fontWeight: '600', color: p.muted }}
                >
                  {total}
                </Text>
              )}
            </Pressable>
          );
        })}
      </View>
      {outfits ? (
        saved.length ? (
          <Saved outfits={saved} onOpen={onOpen} />
        ) : (
          <Text style={s.subtitle}>{t.saved.empty}</Text>
        )
      ) : (
        <ShelfGrid groups={groups} open={set} />
      )}
    </>
  );
}
function Saved({
  outfits,
  onOpen,
}: {
  outfits: Outfit[];
  onOpen: (outfit: Outfit) => void;
}) {
  const { palette: p } = useUI();
  const t = useCopy();
  const [width, set] = useState(0);
  const w = Math.floor((width - 12) / 2);
  return (
    <View
      onLayout={(e) => set(e.nativeEvent.layout.width)}
      style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap' }}
    >
      {w > 0 &&
        outfits.map((o) => (
          <Pressable
            key={o.id}
            accessibilityRole="button"
            accessibilityLabel={t.saved.open(
              o.items.map((i) => i.name).join(', '),
            )}
            onPress={() => onOpen(o)}
            style={{
              width: w,
              backgroundColor: p.white,
              borderRadius: 22,
              alignItems: 'center',
              padding: 8,
            }}
          >
            <OutfitCollage
              outfit={o}
              width={w - 16}
              height={Math.min(230, w * 1.15)}
            />
          </Pressable>
        ))}
    </View>
  );
}
