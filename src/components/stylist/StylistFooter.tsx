import React from 'react';
import { Text, View } from 'react-native';
import { useCopy } from '../../i18n';
import { TenuePending } from '../TenuePending';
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
  const { s } = useUI();
  const t = useCopy();
  const copy = t.stylist;
  return (
    <View style={{ gap: 10 }}>
      <Text style={[s.subtitle, { fontSize: 12, lineHeight: 18 }]}>
        {copy.privacy}
      </Text>
      {pending ? (
        <>
          <TenuePending kind="blazer" label={copy.pending} />
          <Button secondary label={copy.cancel} onPress={onCancel} />
        </>
      ) : (
        <Button label={copy.submit} onPress={onAsk} />
      )}
    </View>
  );
}
