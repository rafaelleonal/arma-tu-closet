import React, { useRef, useState } from 'react';
import {
  Linking,
  ScrollView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import type { EdgeInsets } from 'react-native-safe-area-context';
import { useCopy } from '../../i18n';
import { STICKER_INK, STICKER_PAPER } from '../../theme/palettes';
import { Tenue } from '../Tenue';
import { Dots } from '../Dots';
import { launchPicker } from '../item-editor/localPhoto';
import { Button, useUI } from '../ui';
import { RoundClose } from './RoundClose';
import type { Shot } from './shot';

/** Same compression as a photo chosen from the gallery. */
const QUALITY = 0.65;

/**
 * The camera fills the screen and the garment says how to place itself. Without permission, or
 * where there is no camera, the same screen offers the gallery and the form without a photo.
 */
export function FrameStage({
  insets,
  onShots,
  onClose,
  onWithoutPhoto,
}: {
  insets: EdgeInsets;
  onShots: (shots: Shot[]) => void;
  onClose: () => void;
  onWithoutPhoto: () => void;
}) {
  const t = useCopy();
  const camera = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [ready, setReady] = useState(false);
  const [broken, setBroken] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function run(job: () => Promise<Shot[] | null | undefined>) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const shots = await job();
      if (shots && shots.length > 12) setError(t.capture.batchLimit);
      else if (shots?.length) onShots(shots);
    } catch {
      setError(t.capture.photoFailed);
    } finally {
      setBusy(false);
    }
  }
  const choose = () =>
    run(async () => {
      const result = await launchPicker(false, false, true);
      if (result.canceled) return null;
      return result.assets.map(({ uri, base64 }) => ({ uri, base64 }));
    });
  const shoot = () =>
    run(async () => {
      const picture = await camera.current?.takePictureAsync({
        quality: QUALITY,
        base64: Platform.OS === 'web',
      });
      return picture && [{ uri: picture.uri, base64: picture.base64 }];
    });

  if (!permission?.granted || broken)
    return (
      <NoCamera
        insets={insets}
        // Null while the system still answers; then the screen stays quiet.
        blocked={!!permission && !permission.canAskAgain}
        waiting={!permission}
        broken={broken}
        error={error}
        onAllow={() => void requestPermission()}
        onChoose={() => void choose()}
        onClose={onClose}
        onWithoutPhoto={onWithoutPhoto}
      />
    );
  return (
    <View style={styles.camera}>
      <CameraView
        ref={camera}
        facing="back"
        style={StyleSheet.absoluteFill}
        onCameraReady={() => setReady(true)}
        onMountError={() => setBroken(true)}
      />
      <View style={[styles.top, { paddingTop: insets.top + 12 }]}>
        <RoundClose onPress={onClose} dark />
      </View>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 24 }]}>
        <Text
          accessibilityLiveRegion="polite"
          style={[styles.hint, styles.onCamera]}
        >
          {error || t.capture.hint}
        </Text>
        <View style={styles.controls}>
          <CameraLink
            label={t.capture.choosePhotos}
            onPress={() => void choose()}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.photo.take}
            accessibilityState={{ disabled: !ready || busy }}
            disabled={!ready || busy}
            onPress={() => void shoot()}
            style={({ pressed }) => [
              styles.shutterRing,
              (!ready || busy) && { opacity: 0.5 },
              pressed && { opacity: 0.72 },
            ]}
          >
            <View style={styles.shutter} />
          </Pressable>
          <CameraLink label={t.capture.withoutPhoto} onPress={onWithoutPhoto} />
        </View>
      </View>
    </View>
  );
}

/** Also used by ¿Lo compro?, whose camera asks for the same permission. */
export function NoCamera({
  insets,
  blocked,
  waiting,
  broken,
  error,
  onAllow,
  onChoose,
  onClose,
  onWithoutPhoto,
}: {
  insets: EdgeInsets;
  blocked: boolean;
  waiting: boolean;
  broken: boolean;
  error: string;
  onAllow: () => void;
  onChoose: () => void;
  onClose: () => void;
  onWithoutPhoto: () => void;
}) {
  const { palette, s } = useUI();
  const t = useCopy();
  const [settingsError, setSettingsError] = useState('');
  const canAsk = !waiting && !blocked && !broken;
  const message = broken
    ? t.capture.noCamera
    : blocked
      ? t.photo.cameraBlocked
      : t.capture.allowHint;
  return (
    <View
      style={[
        styles.paper,
        {
          backgroundColor: palette.paper,
          paddingTop: insets.top + 12,
          paddingBottom: insets.bottom + 24,
        },
      ]}
    >
      <Dots />
      <RoundClose onPress={onClose} />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.noCameraBody}
      >
        {!waiting && <Tenue scene="camera" kind="tee" mood="wink" size={116} />}
        {waiting ? null : (
          <Text style={[s.subtitle, { textAlign: 'center' }]}>{message}</Text>
        )}
        {error || settingsError ? (
          <Text
            accessibilityRole="alert"
            style={{ color: palette.rust, fontSize: 13, textAlign: 'center' }}
          >
            {error || settingsError}
          </Text>
        ) : null}
      </ScrollView>
      <View style={{ gap: 10 }}>
        {canAsk ? <Button label={t.capture.allow} onPress={onAllow} /> : null}
        {blocked && !broken && Platform.OS !== 'web' ? (
          <Button
            label={t.city.openSettings}
            onPress={() =>
              void Linking.openSettings().catch(() =>
                setSettingsError(t.photo.openSettingsFailed),
              )
            }
          />
        ) : null}
        <Button secondary label={t.capture.choosePhotos} onPress={onChoose} />
        <Button
          secondary
          label={t.capture.withoutPhoto}
          onPress={onWithoutPhoto}
        />
      </View>
    </View>
  );
}

function CameraLink({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.link, pressed && { opacity: 0.72 }]}
    >
      <Text numberOfLines={2} style={[styles.linkText, styles.onCamera]}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Fixed colors: these sit on the camera image, which no theme controls. */
const SCRIM = '#00000066';
const styles = StyleSheet.create({
  camera: { flex: 1, backgroundColor: STICKER_INK },
  paper: { flex: 1, paddingHorizontal: 24 },
  noCameraBody: {
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: 12,
    justifyContent: 'center',
    gap: 12,
  },
  top: { paddingHorizontal: 16 },
  bottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 28,
    paddingHorizontal: 16,
    backgroundColor: SCRIM,
    gap: 20,
  },
  onCamera: { color: STICKER_PAPER },
  hint: { fontSize: 15, textAlign: 'center' },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  link: {
    width: 96,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkText: { fontSize: 13, fontWeight: '600', textAlign: 'center' },
  shutterRing: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 3,
    borderColor: STICKER_PAPER,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutter: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: STICKER_PAPER,
  },
});
