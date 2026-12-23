import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import type { Category, Outfit, WardrobeItem } from '../../domain';
import { useCopy } from '../../i18n';
import { Button, useUI } from '../ui';
import { ShelfGrid } from './ShelfGrid';
import { WardrobeIcon } from '../WardrobeIcon';
import { ShowcaseGrid } from './ShowcaseGrid';
import { SavedShelf } from '../style/SavedShelf';
import { shelfGroups } from './shelfGroups';

type ViewKey = 'items' | 'saved' | Category;
type Props = {
  items: WardrobeItem[];
  saved: Outfit[];
  onOpen: (outfit: Outfit) => void;
  onEdit: (item: WardrobeItem) => void;
  onTryOn?: () => void;
  onAdd: () => void;
};
export function Shelves({
  items,
  saved,
  onOpen,
  onEdit,
  onTryOn,
  onAdd,
}: Props) {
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
        {!category.items.length && (
          <View style={{ gap: 16 }}>
            <Text style={s.subtitle}>{c.noItems}</Text>
            <Button label={c.add} onPress={onAdd} />
          </View>
        )}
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
          <SavedShelf outfits={saved} onOpen={onOpen} />
        ) : (
          <Text style={s.subtitle}>{t.saved.empty}</Text>
        )
      ) : (
        <ShelfGrid groups={groups} open={set} />
      )}
    </>
  );
}
