import { useShopCopy } from './useShopCopy';
import React from 'react';
import { Text, View } from 'react-native';
import { useCopy } from '../../i18n';
import { useUI } from '../ui';
import { MotionPressable } from '../Feedback';
import { WardrobeIcon } from '../WardrobeIcon';
/** One row keeps the title and the two different exits together. */
export function Navigation({
  title,
  onClose,
  back,
  edit,
}: {
  title: string;
  onClose: () => void;
  back?: () => void;
  edit?: () => void;
}) {
  const { palette: p } = useUI();
  const t = useCopy();
  const shop = useShopCopy();
  const hit = {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  } as const;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 12,
        gap: 4,
      }}
    >
      {back && (
        <MotionPressable
          accessibilityRole="button"
          accessibilityLabel={t.common.back}
          onPress={back}
          style={hit}
        >
          <WardrobeIcon name="back" color={p.ink} size={22} />
        </MotionPressable>
      )}
      <Text
        accessibilityRole="header"
        accessibilityLiveRegion="polite"
        style={{
          flex: 1,
          paddingLeft: back ? 0 : 10,
          fontSize: 19,
          lineHeight: 25,
          fontWeight: '600',
          letterSpacing: -0.45,
          color: p.ink,
        }}
      >
        {title}
      </Text>
      {edit && (
        <MotionPressable
          accessibilityRole="button"
          accessibilityLabel={shop.check}
          onPress={edit}
          style={{
            minHeight: 44,
            minWidth: 44,
            justifyContent: 'center',
            paddingHorizontal: 6,
          }}
        >
          <Text style={{ fontSize: 15, fontWeight: '500', color: p.rust }}>
            {shop.adjust}
          </Text>
        </MotionPressable>
      )}
      <MotionPressable
        accessibilityRole="button"
        accessibilityLabel={t.common.close}
        onPress={onClose}
        style={hit}
      >
        <View
          style={{
            backgroundColor: p.wash,
            width: 34,
            height: 34,
            borderRadius: 17,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontSize: 24, lineHeight: 28, color: p.ink }}>×</Text>
        </View>
      </MotionPressable>
    </View>
  );
}
