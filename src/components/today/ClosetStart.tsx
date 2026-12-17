import React from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { useCopy } from '../../i18n';
import { Tenue } from '../Tenue';
import { Button, useUI } from '../ui';

export function ClosetStart({
  first,
  message,
  showPrevious,
  onAdd,
  onCloset,
  onSecondary,
}: {
  first: boolean;
  message: string;
  showPrevious: boolean;
  onAdd: () => void;
  onCloset: () => void;
  onSecondary: () => void;
}) {
  const { width, height } = useWindowDimensions();

  const size = Math.min(
    width - 48,
    340,
    Math.max(156, height * (first ? 0.36 : 0.26)),
  );
  const { palette, s } = useUI();
  const t = useCopy();
  return (
    <View
      style={{
        alignSelf: 'center',
        width: '100%',
        maxWidth: 420,
        paddingTop: height > 720 ? 14 : 0,
      }}
    >
      <View style={{ alignSelf: 'center', marginBottom: 22 }}>
        <Tenue
          scene={first ? 'boxes' : undefined}
          kind={first ? undefined : 'sweater'}
          mood="look"
          size={size}
        />
      </View>
      <Text
        accessibilityRole="header"
        style={{
          fontSize: width < 360 ? 27 : 32,
          fontWeight: '600',
          letterSpacing: -1,
          color: palette.ink,
        }}
      >
        {first ? t.today.firstOutfit : t.today.emptyTitle}
      </Text>
      <Text
        style={[
          s.subtitle,
          { fontSize: 16, lineHeight: 23, marginTop: 8, marginBottom: 24 },
        ]}
      >
        {first ? t.today.firstHint : message}
      </Text>
      <Button
        label={first ? t.today.addFirst : t.today.goToCloset}
        onPress={first ? onAdd : onCloset}
        style={{
          borderRadius: 28,
          minHeight: 54,
          backgroundColor: palette.rust,
        }}
      />
      {!first && (
        <Pressable
          accessibilityRole="button"
          onPress={onSecondary}
          style={{
            minHeight: 48,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: palette.ink, fontWeight: '600' }}>
            {showPrevious ? t.today.showPrevious : t.today.reviewStyle}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
