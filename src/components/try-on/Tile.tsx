import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import type { WardrobeItem } from '../../domain';
import type { Palette } from '../../theme/ThemeProvider';
import { useGarmentImages } from '../Garment';
import { DrawingSticker } from '../Sticker';
import { useUI } from '../ui';
import { MIRROR_BLEED } from './Mirror';
import type { TryOnGarment } from './session';

type GarmentPicture = Pick<TryOnGarment, 'key' | 'photoUri' | 'cutoutUri'>;

/** The image helpers work on closet garments; a session garment borrows that shape. */
function asItem(garment: GarmentPicture): WardrobeItem {
  return {
    id: garment.key,
    name: '',
    category: 'layer',
    colors: [],
    occasions: [],
    warmth: 1,
    rainReady: false,
    available: true,
    photoUri: garment.photoUri,
    cutoutUri: garment.cutoutUri,
  };
}

/**
 * A garment as a product picture: its photo filling the frame, or its cut-out resting on a plain
 * ground. Straight and without a sticker's border, so two garments compare like for like.
 */
export function GarmentArt({
  garment,
  style,
}: {
  garment: GarmentPicture;
  style?: ViewStyle;
}) {
  const { palette } = useUI();
  const { cutoutUri, photoUri, fail } = useGarmentImages(asItem(garment));
  return (
    <View style={[artStyles.box, { backgroundColor: palette.art }, style]}>
      {cutoutUri ? (
        <Image
          accessible={false}
          source={{ uri: cutoutUri }}
          onError={fail(cutoutUri)}
          resizeMode="contain"
          style={artStyles.cutout}
        />
      ) : photoUri ? (
        <Image
          accessible={false}
          source={{ uri: photoUri }}
          onError={fail(photoUri)}
          resizeMode="cover"
          style={StyleSheet.absoluteFill}
        />
      ) : (
        // The photo is gone from this device: say so with the generic drawing.
        <DrawingSticker kind="jacket" maxWidth={52} maxHeight={52} />
      )}
    </View>
  );
}

/**
 * One choice in a tray. `art` fills the frame; `mark` draws a plain dashed tile, such as the one
 * that adds another garment. The order badge and the status mark sit on the picture.
 */
export function Tile({
  label,
  accessibilityLabel,
  art,
  mark,
  width = 96,
  height = 104,
  selected,
  badge,
  status,
  disabled,
  onPress,
}: {
  label: string;
  accessibilityLabel?: string;
  art?: React.ReactNode;
  mark?: string;
  width?: number;
  height?: number;
  selected?: boolean;
  badge?: string;
  status?: 'ready' | 'pending';
  disabled?: boolean;
  onPress: () => void;
}) {
  const { palette } = useUI();
  const styles = useMemo(() => createStyles(palette), [palette]);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected: !!selected, disabled: !!disabled }}
      aria-pressed={!!selected}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [{ width }, pressed && { opacity: 0.72 }]}
    >
      <View style={[styles.ring, selected && { borderColor: palette.rust }]}>
        <View
          style={[
            styles.frame,
            { height: height - 10 },
            art ? null : styles.dashed,
          ]}
        >
          {art ?? <Text style={styles.mark}>{mark}</Text>}
          {status === 'pending' ? (
            <View style={styles.veil}>
              <ActivityIndicator color={palette.ink} />
            </View>
          ) : null}
          {status === 'ready' ? (
            <View style={[styles.dot, styles.done]}>
              <Text style={styles.dotText}>✓</Text>
            </View>
          ) : null}
          {badge ? (
            <View style={[styles.dot, styles.order]}>
              <Text style={styles.dotText}>{badge}</Text>
            </View>
          ) : null}
        </View>
      </View>
      <Text
        numberOfLines={1}
        style={[styles.label, selected && { fontWeight: '700' }]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/** A row of tiles that reaches both edges of the tray and scrolls sideways. */
export function TileRail({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={railStyles.rail}
      contentContainerStyle={railStyles.content}
    >
      {children}
    </ScrollView>
  );
}

const artStyles = StyleSheet.create({
  // Fills its frame even when the frame centers what it holds.
  box: {
    flex: 1,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cutout: { position: 'absolute', left: 8, right: 8, top: 6, bottom: 6 },
});
const railStyles = StyleSheet.create({
  rail: { marginHorizontal: -MIRROR_BLEED, flexGrow: 0 },
  content: { paddingHorizontal: MIRROR_BLEED - 5, gap: 4 },
});
const createStyles = (palette: Palette) =>
  StyleSheet.create({
    // Always there, so choosing a tile does not move its neighbours.
    ring: {
      padding: 3,
      borderWidth: 2,
      borderRadius: 22,
      borderColor: 'transparent',
    },
    frame: {
      borderRadius: 16,
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: palette.art,
    },
    dashed: {
      backgroundColor: 'transparent',
      borderWidth: 1.5,
      borderStyle: 'dashed',
      borderColor: palette.line,
    },
    mark: { fontSize: 22, color: palette.muted },
    veil: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: palette.floating,
    },
    dot: {
      position: 'absolute',
      top: 6,
      minWidth: 22,
      height: 22,
      borderRadius: 11,
      alignItems: 'center',
      justifyContent: 'center',
    },
    order: { left: 6, backgroundColor: palette.ink },
    done: { right: 6, backgroundColor: palette.ink },
    dotText: { fontSize: 12, fontWeight: '700', color: palette.onInk },
    label: {
      marginTop: 2,
      paddingHorizontal: 5,
      fontSize: 12,
      lineHeight: 16,
      color: palette.ink,
    },
  });
