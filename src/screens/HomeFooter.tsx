import React from 'react';
import { TabBar, type Tab } from '../components/AppChrome';
import { BuildOutfitBar } from './ClosetScreen';
import type { HomeShellProps } from './HomeShell';
import { ShoppingScreen } from './shopping';

const TABS: readonly Tab[] = ShoppingScreen
  ? ['today', 'shop', 'closet', 'style']
  : ['today', 'closet', 'style'];

export function HomeFooter({
  props,
  preview,
  onManual,
}: {
  props: HomeShellProps;
  preview: boolean;
  onManual: () => void;
}) {
  const { tab, data, recs, autosave, onTab } = props;
  return (
    <>
      {tab === 'closet' && data.items.length > 0 && !preview && (
        <BuildOutfitBar onPress={onManual} />
      )}
      <TabBar
        today={recs.today}
        tab={tab}
        tabs={TABS}
        onChange={(value) => {
          onTab(value);
          autosave.setNotice('');
        }}
      />
    </>
  );
}
