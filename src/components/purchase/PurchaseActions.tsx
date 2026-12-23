import { useShopCopy } from './useShopCopy';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useCopy } from '../../i18n';
import { Button, useUI } from '../ui';
import { StoreLink } from './PurchaseLink';
import type { IdeaErrorCode } from '../../storage/purchaseIdeas';

type Props = {
  onSave: () => void;
  onPass: () => void;
  onFit?: () => void;
  /** Opened from a saved idea, so saving updates it. */
  restored?: boolean;
  /** Whether the idea is still there after closing the app. */
  keeps?: boolean;
  saving?: boolean;
  error?: IdeaErrorCode;
  link?: string;
};
export function PurchaseActions({
  onSave,
  onPass,
  onFit,
  restored,
  keeps,
  saving = false,
  error,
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
            label={
              saving ? shop.saving : restored ? shop.saveChanges : shop.save
            }
            disabled={saving}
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
        accessibilityRole={error ? 'alert' : undefined}
        style={{
          color: error ? p.ink : p.muted,
          textAlign: 'center',
          fontSize: 13,
          lineHeight: 18,
        }}
      >
        {error ? shop.saveErrors[error] : keeps ? shop.keeps : c.sessionOnly}
      </Text>
    </View>
  );
}

export function Passed({
  onUndo,
  onClose,
  restored,
}: {
  restored: boolean;
  onUndo: () => void;
  onClose: () => void;
}) {
  const { s } = useUI();
  const c = useCopy().marketReview;
  return (
    <View style={{ gap: 12 }}>
      <Text style={s.subtitle} accessibilityLiveRegion="polite">
        {restored ? c.passSaved : c.pass}
      </Text>
      <Button label={c.backToCloset} onPress={onClose} />
      <Button secondary label={c.undo} onPress={onUndo} />
    </View>
  );
}
