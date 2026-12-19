import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useCopy } from '../../i18n';
import { TenuePending } from '../TenuePending';
import { useUI } from '../ui';

/** Only show the guide if decoding the selected photo takes a noticeable moment. */
export function PhotoPreview({ uri }: { uri: string }) {
  const t = useCopy();
  const { palette, s } = useUI();
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [showGuide, setShowGuide] = useState(false);
  useEffect(() => {
    if (state !== 'loading') return;
    const timer = setTimeout(() => setShowGuide(true), 300);
    return () => clearTimeout(timer);
  }, [state]);
  return (
    <View
      style={[
        styles.frame,
        { borderColor: palette.line, backgroundColor: palette.white },
      ]}
    >
      <Image
        accessibilityLabel={t.capture.photoLabel}
        source={{ uri }}
        resizeMode="contain"
        style={StyleSheet.absoluteFill}
        onLoad={() => setState('ready')}
        onError={() => setState('error')}
      />
      {state === 'loading' && showGuide ? (
        <View
          pointerEvents="none"
          style={[styles.status, { backgroundColor: palette.white }]}
        >
          <TenuePending
            scene="camera"
            kind="tee"
            label={t.photo.preparingPreview}
          />
        </View>
      ) : null}
      {state === 'error' ? (
        <Text
          accessibilityRole="alert"
          style={[
            s.subtitle,
            styles.status,
            { backgroundColor: palette.white },
          ]}
        >
          {t.photo.previewFailed}
        </Text>
      ) : null}
    </View>
  );
}
const styles = StyleSheet.create({
  frame: {
    flex: 1,
    width: '100%',
    maxWidth: 420,
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  status: { padding: 10, margin: 8, borderRadius: 14 },
});
