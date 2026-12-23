import React from 'react';
import {
  Animated,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import type { TryOnRoute } from '../../ai/tryOn';
import { useCopy } from '../../i18n';
import { useArrival } from '../onboarding/motion';
import { useUI } from '../ui';

export function ConfirmSelection({
  photos,
  backLabel,
  onBack,
}: {
  photos: string[];
  /** What there is to change, when it is not the garments. */
  backLabel?: string;
  onBack: () => void;
}) {
  const { palette: p } = useUI();
  const { width, fontScale } = useWindowDimensions();
  const copy = useCopy().tryOn;
  const columns = Math.min(photos.length, 5);
  const available = width - 48 - 12 - 48 * Math.max(1, fontScale);
  const thumb = Math.min(
    55,
    Math.max(36, Math.floor((available - 22 - 8 * (columns - 1)) / columns)),
  );
  return (
    <View style={[styles.row, { gap: 12 }]}>
      <View style={[styles.row, { flex: 1, flexWrap: 'wrap', gap: 8 }]}>
        {photos.map((uri, i) => (
          <React.Fragment key={i}>
            {i === 1 && (
              <Text
                accessible={false}
                aria-hidden
                style={{ fontSize: 19, color: p.muted }}
              >
                +
              </Text>
            )}
            <Photo uri={uri} index={i} count={photos.length} size={thumb} />
          </React.Fragment>
        ))}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={backLabel ?? copy.continueLook}
        onPress={onBack}
        style={({ pressed }) => [styles.edit, { opacity: pressed ? 0.6 : 1 }]}
      >
        <Text style={{ color: p.rust, fontSize: 15, fontWeight: '600' }}>
          {copy.editPhotos}
        </Text>
      </Pressable>
    </View>
  );
}

function Photo({
  uri,
  index,
  count,
  size,
}: {
  uri: string;
  index: number;
  count: number;
  size: number;
}) {
  const { palette: p } = useUI();
  const t = useCopy();
  const arrival = useArrival(uri, 270, Math.min(index, 5) * 45);
  return (
    <Animated.View
      style={{
        opacity: arrival,
        transform: [
          {
            translateY: arrival.interpolate({
              inputRange: [0, 1],
              outputRange: [8, 0],
            }),
          },
        ],
      }}
    >
      <Image
        accessible
        accessibilityLabel={
          index
            ? t.capture.batchPosition(index + 1, count)
            : t.tryOn.personLabel
        }
        source={{ uri }}
        resizeMode="contain"
        style={{
          width: size,
          height: Math.round(size * 1.2),
          backgroundColor: p.art,
          borderRadius: 12,
          overflow: 'hidden',
        }}
      />
    </Animated.View>
  );
}

export function PhotoNotice({
  route,
  count,
}: {
  route: TryOnRoute;
  count: number;
}) {
  const { palette: p } = useUI();
  const t = useCopy().tryOn;
  if (!route.sends || route.simulated)
    return (
      <View style={{ gap: 4 }}>
        <Text
          accessibilityRole="header"
          style={{ color: p.ink, fontWeight: '600' }}
        >
          {t.simulatedTitle}
        </Text>
        <Text style={[styles.body, { color: p.ink }]}>
          {route.sends ? t.serverSimulatedBody : t.simulatedBody}
        </Text>
      </View>
    );
  return (
    <Text style={[styles.body, { color: p.ink }]}>
      {t.confirmBody(count, route.processors, route.retentionDays)}
    </Text>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  edit: {
    minHeight: 44,
    minWidth: 44,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  body: { fontSize: 14, lineHeight: 20 },
});
