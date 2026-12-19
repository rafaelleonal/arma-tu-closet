import React, { useEffect, useState } from 'react';
import { Portrait } from './Portrait';
import { useFeedback } from '../Feedback';
import { useUI } from '../ui';
import {
  View,
  Image,
  StyleSheet,
  Animated,
  Platform,
  Text,
} from 'react-native';
import { useCopy } from '../../i18n';
import type { TryOnGarment, TryOnSession } from './session';
import { GarmentArt } from './Tile';

// A generated picture is indivisible. A draft or rehearsal is a set of
// separate garment photos, never a collage on top of the person's body.
export function Preview({
  session,
  look,
  original = false,
  thumbnail,
}: {
  session: TryOnSession;
  look?: TryOnGarment;
  original?: boolean;
  thumbnail?: boolean;
}) {
  const c = useCopy().tryOn;
  const variant = look && session.variants[look.key];
  const result =
    variant?.status === 'ready' && !variant.simulated
      ? variant.imageUri
      : undefined;
  const uri = original
    ? session.originalUri
    : look
      ? result
      : session.personUri;
  if (uri && thumbnail)
    return (
      <Image
        accessible={false}
        source={{ uri }}
        style={StyleSheet.absoluteFill}
        resizeMode="contain"
      />
    );
  if (uri)
    return (
      <MirrorPhoto
        uri={uri}
        label={original || !look ? c.original : c.approximate}
      />
    );
  return (
    <View style={s.pieces}>
      {look?.parts?.map((part) => (
        <View key={part.key} style={s.cell}>
          <GarmentArt garment={part} />
        </View>
      ))}
    </View>
  );
}
const s = StyleSheet.create({
  pieces: { flex: 1, padding: 8, gap: 6, alignItems: 'center' },
  cell: {
    flex: 1,
    width: '100%',
    maxWidth: 220,
    borderRadius: 16,
    overflow: 'hidden',
  },
});

// Keep exactly one settled photo while its replacement loads. Keying the
// incoming frame cancels its animation when a faster gesture supersedes it.
function MirrorPhoto({ uri, label }: { uri: string; label: string }) {
  const [settled, setSettled] = useState(uri);
  return (
    <View accessible accessibilityLabel={label} style={StyleSheet.absoluteFill}>
      <Portrait uri={settled} />
      {uri !== settled && (
        <IncomingPhoto key={uri} uri={uri} onSettled={setSettled} />
      )}
    </View>
  );
}

function IncomingPhoto({
  uri,
  onSettled,
}: {
  uri: string;
  onSettled: (uri: string) => void;
}) {
  const { reduceMotion } = useFeedback();
  const { palette: p } = useUI();
  const c = useCopy();
  const [opacity] = useState(() => new Animated.Value(0));
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>(
    'loading',
  );
  useEffect(() => {
    if (status !== 'ready') return;
    const fade = Animated.timing(opacity, {
      toValue: 1,
      duration: reduceMotion ? 0 : 190,
      useNativeDriver: Platform.OS !== 'web',
    });
    fade.start(({ finished }) => {
      if (finished) onSettled(uri);
    });
    return () => fade.stop();
  }, [status, uri, reduceMotion, onSettled, opacity]);
  if (status === 'failed')
    return (
      <View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: p.art, justifyContent: 'center', padding: 60 },
        ]}
      >
        <Text
          accessibilityRole="alert"
          style={{ textAlign: 'center', color: p.ink }}
        >
          {c.capture.photoFailed}
        </Text>
      </View>
    );
  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, { opacity, backgroundColor: p.art }]}
    >
      <Portrait
        uri={uri}
        onLoad={() => setStatus('ready')}
        onError={() => setStatus('failed')}
      />
    </Animated.View>
  );
}
