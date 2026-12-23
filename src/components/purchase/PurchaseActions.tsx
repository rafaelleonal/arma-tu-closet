import { useShopCopy } from './useShopCopy';
import { useViewsCopy } from './useViewsCopy';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useCopy } from '../../i18n';
import { Button, useUI } from '../ui';
import { StoreLink } from './PurchaseLink';
import type { IdeaErrorCode } from '../../storage/purchaseIdeas';

type Props = {
  onSave: () => void;
  /** Leaving without saving. A saved idea is removed from its own page, not from here. */
  onPass?: () => void;
  /** The Mirror ran out for today, so what is saved waits for tomorrow. */
  later?: boolean;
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
  later,
  restored,
  keeps,
  saving = false,
  error,
  link,
}: Props) {
  const c = useCopy().marketReview,
    shop = useShopCopy(),
    views = useViewsCopy().stopped;
  const { palette: p } = useUI();
  return (
    <View style={{ gap: 6 }}>
      {link && <StoreLink link={link} />}
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
        <View style={{ flex: 1 }}>
          <Button
            label={
              saving
                ? shop.saving
                : restored
                  ? shop.saveChanges
                  : later
                    ? views.save
                    : shop.save
            }
            disabled={saving}
            onPress={onSave}
          />
        </View>
        {onPass && (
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
        )}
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
