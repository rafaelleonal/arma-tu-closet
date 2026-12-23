import { useShopCopy } from './useShopCopy';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useCopy } from '../../i18n';
import { Button, useUI } from '../ui';
import { StoreLink } from './PurchaseLink';

type Props = {
  onSave: () => void;
  onPass: () => void;
  onFit?: () => void;
  replacing?: boolean;
  link?: string;
};
export function PurchaseActions({
  onSave,
  onPass,
  onFit,
  replacing,
  link,
}: Props) {
  const c = useCopy().marketReview,
    shop = useShopCopy();
  const { palette: p } = useUI();
  return (
    <View style={{ gap: 6 }}>
      {onFit && <Button label={c.openMirror} onPress={onFit} />}
      {link && <StoreLink link={link} />}
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
        <View style={{ flex: 1 }}>
          <Button
            secondary={!!onFit}
            label={replacing ? c.replace : shop.save}
            onPress={onSave}
          />
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={onPass}
          style={({ pressed }) => ({
            flex: 1,
            minHeight: 48,
            justifyContent: 'center',
            alignItems: 'center',
            opacity: pressed ? 0.6 : 1,
          })}
        >
          <Text style={{ fontSize: 16, color: p.ink }}>{c.discard}</Text>
        </Pressable>
      </View>
      <Text
        style={{
          color: p.muted,
          textAlign: 'center',
          fontSize: 13,
          lineHeight: 18,
        }}
      >
        {c.sessionOnly}
      </Text>
    </View>
  );
}

export function Passed({
  onUndo,
  onClose,
}: {
  onUndo: () => void;
  onClose: () => void;
}) {
  const { s } = useUI();
  const c = useCopy().marketReview;
  return (
    <View style={{ gap: 12 }}>
      <Text style={s.subtitle} accessibilityLiveRegion="polite">
        {c.pass}
      </Text>
      <Button label={c.backToCloset} onPress={onClose} />
      <Button secondary label={c.undo} onPress={onUndo} />
    </View>
  );
}
