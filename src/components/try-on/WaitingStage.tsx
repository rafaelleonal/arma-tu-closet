import React from 'react';
import { Text, View } from 'react-native';
import { useCopy } from '../../i18n';
import { useUI } from '../ui';
import { Primary } from './StudioControls';
import { roundGarments } from './queries';
import { type TryOnSession } from './session';

export function WaitingStage({
  session,
  onCancel,
}: {
  session: TryOnSession;
  onCancel: () => void;
}) {
  const { palette: p } = useUI();
  const c = useCopy().tryOn;
  const looks = roundGarments(session);
  const ready = looks.filter(
    (g) => session.variants[g.key]?.status === 'ready',
  );
  return (
    <View style={{ gap: 10 }}>
      <Text
        accessibilityLiveRegion="polite"
        style={{
          fontSize: 19,
          color: p.ink,
          fontWeight: '600',
          textAlign: 'center',
        }}
      >
        {c.preparing}
      </Text>
      <Text
        style={{
          fontSize: 13,
          color: p.muted,
          textAlign: 'center',
          marginBottom: 6,
        }}
      >
        {ready.length
          ? c.progress(ready.length, looks.length)
          : c.generatingHint}
      </Text>
      <View>
        <Primary onPress={onCancel} label={c.cancel} />
      </View>
    </View>
  );
}
