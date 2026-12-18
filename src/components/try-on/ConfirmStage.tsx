import React from 'react';
import * as AppleAuthentication from 'expo-apple-authentication';
import { Image, StyleSheet, Text, View } from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';
import type { TryOnErrorCode, TryOnRoute } from '../../ai/tryOn';
import { useCopy } from '../../i18n';
import { useTheme } from '../../theme/ThemeProvider';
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
  signedIn,
  signing,
  signInFailed,
  onSignIn,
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
  /** False when this route sends photos and there is no session yet: sign in comes first. */
  signedIn: boolean;
  signing: boolean;
  signInFailed: boolean;
  onSignIn: () => void;
  onSend: () => void;
  onBack: () => void;
  onClose: () => void;
}) {
  const { palette, s } = useUI();
  const { isDark } = useTheme();
  const t = useCopy();
  const copy = t.tryOn;
  // Every photo that leaves, once: a look sends each of its garments.
  const photos = garments
    .flatMap((garment) => garment.parts ?? [garment])
    .filter(
      (part, index, all) =>
        all.findIndex((other) => other.photoUri === part.photoUri) === index,
    );
  const small = photos.length > 3;
  const body = !route.sends
    ? copy.simulatedBody
    : route.simulated
      ? copy.serverSimulatedBody
      : copy.confirmBody(route.processors, route.retentionDays);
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
        <View
          style={[
            styles.thumb,
            small && styles.small,
            { backgroundColor: palette.art },
          ]}
        >
          <Image
            accessible={false}
            source={{ uri: personUri }}
            resizeMode="cover"
            style={StyleSheet.absoluteFill}
          />
        </View>
        {photos.map((garment) => (
          <View key={garment.key} style={[styles.thumb, small && styles.small]}>
            <GarmentArt garment={garment} />
          </View>
        ))}
      </View>
      <TrayTitle>
        {route.simulated
          ? copy.simulatedTitle
          : copy.confirmTitle(photos.length + 1)}
      </TrayTitle>
      <Text style={s.subtitle}>{body}</Text>
      {error || signInFailed ? (
        <Text
          accessibilityRole="alert"
          style={{ color: palette.rust, fontSize: 14 }}
        >
          {signInFailed ? copy.signInFailed : error && copy.errors[error]}
        </Text>
      ) : null}
      {signedIn ? (
        <Button
          label={route.simulated ? copy.simulatedSend : copy.send}
          onPress={onSend}
          style={styles.main}
        />
      ) : (
        <>
          <Text style={[s.subtitle, { fontSize: 13 }]}>
            {copy.signInNeeded}
          </Text>
          {/* Apple's own button, as its guidelines ask; the label comes from the system. */}
          <AppleAuthentication.AppleAuthenticationButton
            buttonType={
              AppleAuthentication.AppleAuthenticationButtonType.CONTINUE
            }
            buttonStyle={
              isDark
                ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE
                : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK
            }
            cornerRadius={28}
            onPress={signing ? () => {} : onSignIn}
            style={[styles.main, { opacity: signing ? 0.5 : 1 }]}
          />
        </>
      )}
      <QuietLink label={copy.notNow} onPress={onBack} />
    </Mirror>
  );
}

const styles = StyleSheet.create({
  thumbs: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  thumb: { width: 72, height: 92, borderRadius: 16, overflow: 'hidden' },
  // Several looks send many photos: they shrink so all of them stay in view.
  small: { width: 52, height: 66, borderRadius: 12 },
  main: { minHeight: 56, borderRadius: 28 },
});
