import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useCopy } from '../../i18n';
import { Button, useUI } from '../ui';

/** The privacy line next to the only action that sends anything, and a way out while it waits. */
export function StylistFooter({
  pending,
  onAsk,
  onCancel,
}: {
  pending: boolean;
  onAsk: () => void;
  onCancel: () => void;
}) {
  const { palette, s } = useUI();
  const t = useCopy();
  const copy = t.stylist;
  return (
    <View style={{ gap: 10 }}>
      <Text style={[s.subtitle, { fontSize: 12, lineHeight: 18 }]}>
        {copy.privacy}
      </Text>
      {pending ? (
        <>
          <View
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={copy.pending}
            accessibilityLiveRegion="polite"
            style={[s.row, { minHeight: 48 }]}
          >
            <ActivityIndicator color={palette.ink} />
            <Text style={{ flex: 1, color: palette.ink, fontSize: 13 }}>
              {copy.pending}
            </Text>
          </View>
          <Button secondary label={copy.cancel} onPress={onCancel} />
        </>
      ) : (
        <Button label={copy.submit} onPress={onAsk} />
      )}
    </View>
  );
}
