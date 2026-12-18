import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { CATEGORIES, type Category, type WardrobeItem } from '../domain';
import { useCopy } from '../i18n';
import { CategoryTabs } from './closet/CategoryTabs';
import { ShowcaseGrid } from './closet/ShowcaseGrid';
import { useUI } from './ui';

/** A person's garments as a showcase, filtered by category with text tabs. */
export function ClosetGrid({
  items,
  onEdit,
}: {
  items: WardrobeItem[];
  onEdit: (item: WardrobeItem) => void;
}) {
  const { s } = useUI();
  const t = useCopy();
  const [category, setCategory] = useState<Category | 'all'>('all');
  const present = CATEGORIES.filter((value) =>
    items.some((item) => item.category === value),
  );
  const visible = items.filter(
    (item) => category === 'all' || item.category === category,
  );
  return (
    <View>
      <CategoryTabs<Category | 'all'>
        value={category}
        onChange={setCategory}
        tabs={[
          { value: 'all', label: t.closet.all },
          ...present.map((value) => ({
            value,
            label: t.categories[value],
          })),
        ]}
      />
      <ShowcaseGrid
        items={visible}
        labelFor={(item) => t.closet.edit(item.name)}
        onPress={onEdit}
      />
      {!visible.length ? (
        <Text style={s.subtitle}>{t.closet.emptyCategory}</Text>
      ) : null}
    </View>
  );
}
