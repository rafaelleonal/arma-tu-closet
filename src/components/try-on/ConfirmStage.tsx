import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';
import type { TryOnErrorCode, TryOnRoute } from '../../ai/tryOn';
import { useCopy } from '../../i18n';
import { Button, useUI } from '../ui';
import { Mirror, QuietLink, TrayTitle } from './Mirror';
import type { TryOnGarment } from './session';
import { GarmentArt } from './Tile';

/**
 * Shows every photo about to leave and says where they go, over the person's own photo. One
 * confirmation covers the garments chosen; what it says comes from the route, never from memory.
 */
export function ConfirmStage({
  insets,
  route,
  personUri,
  garments,
  error,
  onSend,
  onBack,
  onClose,
}: {
  insets: EdgeInsets;
  route: TryOnRoute;
  personUri: string;
  /** The garments this confirmation sends; one already made is not sent again. */
  garments: TryOnGarment[];
  error?: TryOnErrorCode;
  onSend: () => void;
  onBack: () => void;
  onClose: () => void;
}) {
  const { palette, s } = useUI();
  const t = useCopy();
  const copy = t.tryOn;
  return (
    <Mirror
      insets={insets}
      pictures={[personUri]}
      shown={personUri}
      label={copy.personLabel}
      onClose={onClose}
      overlay={
        <View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: palette.overlay },
          ]}
        />
      }
    >
      <View style={styles.thumbs}>
        <View style={[styles.thumb, { backgroundColor: palette.art }]}>
          <Image
            accessible={false}
            source={{ uri: personUri }}
            resizeMode="cover"
            style={StyleSheet.absoluteFill}
          />
        </View>
        {garments.map((garment) => (
          <View key={garment.key} style={styles.thumb}>
            <GarmentArt garment={garment} />
          </View>
        ))}
      </View>
      <TrayTitle>
        {route.simulated
          ? copy.simulatedTitle
          : copy.confirmTitle(garments.length + 1)}
      </TrayTitle>
      <Text style={s.subtitle}>
        {route.simulated
          ? copy.simulatedBody
          : copy.confirmBody(route.processors, route.retentionDays)}
      </Text>
      {error ? (
        <Text
          accessibilityRole="alert"
          style={{ color: palette.rust, fontSize: 14 }}
        >
          {copy.errors[error]}
        </Text>
      ) : null}
      <Button
        label={route.simulated ? copy.simulatedSend : copy.send}
        onPress={onSend}
        style={styles.main}
      />
      <QuietLink label={copy.notNow} onPress={onBack} />
    </Mirror>
  );
}

const styles = StyleSheet.create({
  thumbs: { flexDirection: 'row', gap: 10 },
  thumb: { width: 72, height: 92, borderRadius: 16, overflow: 'hidden' },
  main: { minHeight: 56, borderRadius: 28 },
});
