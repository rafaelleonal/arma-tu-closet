import React, { useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCopy } from '../../i18n';
import { STICKER_INK, STICKER_PAPER } from '../../theme/palettes';
import { NoCamera } from '../capture/FrameStage';
import { RoundClose } from '../capture/RoundClose';
import { FloatingCompanion } from '../Companion';
import { ModalScreen } from '../ModalHost';
import { WardrobeIcon } from '../WardrobeIcon';
import { useViewsCopy } from './useViewsCopy';

/** Tenue asks for one thing: the whole piece. The photo stays on the phone. */
export function ShopCamera({
  busy,
  failed,
  onTaken,
  onGallery,
  onWithoutPhoto,
  onClose,
}: {
  busy: boolean;
  failed: boolean;
  onTaken: (picture: { uri: string; base64?: string }) => void;
  onGallery: () => void;
  onWithoutPhoto: () => void;
  onClose: () => void;
}) {
  const t = useCopy();
  const c = useViewsCopy().camera;
  const insets = useSafeAreaInsets();
  const camera = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [ready, setReady] = useState(false);
  const [broken, setBroken] = useState(false);
  const [shooting, setShooting] = useState(false);
  const [missed, setMissed] = useState(false);
  const blocked = !ready || busy || shooting;
  const error = failed || missed ? t.capture.photoFailed : '';
  async function shoot() {
    if (blocked) return;
    setShooting(true);
    setMissed(false);
    try {
      const picture = await camera.current?.takePictureAsync({ quality: 0.7 });
      if (picture) onTaken(picture);
      else setMissed(true);
    } catch {
      setMissed(true);
    } finally {
      setShooting(false);
    }
  }
  if (!permission?.granted || broken)
    return (
      <ModalScreen animation="fade" onRequestClose={onClose}>
        <NoCamera
          insets={insets}
          blocked={!!permission && !permission.canAskAgain}
          waiting={!permission}
          broken={broken}
          error={error}
          onAllow={() => void requestPermission()}
          onChoose={onGallery}
          onClose={onClose}
          onWithoutPhoto={onWithoutPhoto}
        />
      </ModalScreen>
    );
  return (
    <ModalScreen
      animation="fade"
      background={STICKER_INK}
      onRequestClose={onClose}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: STICKER_INK,
          paddingTop: insets.top + 8,
          paddingBottom: insets.bottom + 18,
          paddingHorizontal: 24,
          gap: 16,
        }}
      >
        <RoundClose onPress={onClose} dark />
        <View
          style={{
            flex: 1,
            borderTopLeftRadius: 180,
            borderTopRightRadius: 180,
            borderBottomLeftRadius: 30,
            borderBottomRightRadius: 30,
            overflow: 'hidden',
          }}
        >
          <CameraView
            ref={camera}
            facing="back"
            style={{ flex: 1 }}
            onCameraReady={() => setReady(true)}
            onMountError={() => setBroken(true)}
          />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <FloatingCompanion
            size={92}
            colors={{ rust: STICKER_PAPER, paper: STICKER_INK }}
          />
          <View style={{ flex: 1, gap: 3 }} accessibilityLiveRegion="polite">
            <Text
              accessibilityRole="header"
              style={{ color: STICKER_PAPER, fontSize: 24, fontWeight: '600' }}
            >
              {c.say}
            </Text>
            <Text style={{ color: STICKER_PAPER, fontSize: 16 }}>
              {error || c.hint}
            </Text>
          </View>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Round icon="photo" label={c.gallery} onPress={onGallery} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.photo.take}
            accessibilityState={{ disabled: blocked }}
            disabled={blocked}
            onPress={() => void shoot()}
            style={({ pressed }) => ({
              width: 78,
              height: 78,
              borderRadius: 39,
              borderWidth: 3,
              borderColor: STICKER_PAPER,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: blocked ? 0.5 : pressed ? 0.72 : 1,
            })}
          >
            <View
              style={{
                width: 62,
                height: 62,
                borderRadius: 31,
                backgroundColor: STICKER_PAPER,
              }}
            />
          </Pressable>
          <Round
            icon="hanger"
            label={t.purchase.manual}
            onPress={onWithoutPhoto}
          />
        </View>
      </View>
    </ModalScreen>
  );
}

function Round({
  icon,
  label,
  onPress,
}: {
  icon: 'photo' | 'hanger';
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({
        width: 54,
        height: 54,
        borderRadius: 27,
        backgroundColor: '#FFFFFF24',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <WardrobeIcon name={icon} size={24} color={STICKER_PAPER} />
    </Pressable>
  );
}
