import React, { useState } from 'react';
import { MagicButton } from './MagicButton';
import { PhotoFraming } from './PhotoFraming';
import { StyleSheet, Text, View } from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';
import type { TryOnPhotoProblem } from '../../hooks/useTryOn';
import { useCopy, type Copy } from '../../i18n';
import { Bubble } from '../Bubble';
import { Tenue } from '../Tenue';
import { Button, useUI } from '../ui';
import { Mirror, QuietLink, TrayTitle } from './Mirror';

export function photoProblemText(t: Copy, problem?: TryOnPhotoProblem) {
  if (problem === 'camera-denied') return t.photo.cameraDenied;
  if (problem === 'camera-blocked') return t.photo.cameraBlocked;
  return problem ? t.capture.photoFailed : '';
}

const CORNERS = [
  { left: 0, top: 0, borderRightWidth: 0, borderBottomWidth: 0 },
  { right: 0, top: 0, borderLeftWidth: 0, borderBottomWidth: 0 },
  { left: 0, bottom: 0, borderRightWidth: 0, borderTopWidth: 0 },
  { right: 0, bottom: 0, borderLeftWidth: 0, borderTopWidth: 0 },
] as const;

/** Says how to frame the photo before there is one, and who is asking for it. */
function Viewfinder({ top }: { top: number }) {
  const { palette } = useUI();
  const t = useCopy();
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={[styles.frame, { top }]}>
        {CORNERS.map((corner, index) => (
          <View
            key={index}
            style={[styles.corner, corner, { borderColor: palette.muted }]}
          />
        ))}
        <Text style={[styles.frameText, { color: palette.muted }]}>
          {t.tryOn.photoFrame}
        </Text>
      </View>
      <View style={styles.say}>
        <Tenue scene="mirror" kind="jacket" mood="look" size={84} />
        <View style={{ flex: 1 }}>
          <Bubble tail="left">{t.tryOn.photoSay}</Bubble>
        </View>
      </View>
    </View>
  );
}

/**
 * One idea: your photo. Choosing it keeps it on this device; nothing is sent from here. With a
 * photo already chosen, this is where it is changed.
 */
export function PhotoStage({
  personUri,
  insets,
  problem,
  picking,
  onPick,
  onKeep,
  onAuto,
  notice,
  onCrop,
  onClose,
}: {
  personUri?: string;
  insets: EdgeInsets;
  problem?: TryOnPhotoProblem;
  picking: boolean;
  onPick: (camera: boolean) => void;
  /** Goes on with the photo already chosen, to pick the clothes by hand. */
  onKeep: () => void;
  /** «Tenue te arma un outfit»: looks from today's ideas. */
  onAuto: () => void;
  /** Why Tenue could not put a look together, if it could not. */
  notice?: string;
  onCrop: (uri: string) => void;
  onClose: () => void;
}) {
  const { palette, s } = useUI();
  const t = useCopy();
  const copy = t.tryOn;
  const error = photoProblemText(t, problem);
  const [cropping, setCropping] = useState(false);
  const [changing, setChanging] = useState(false);
  if (cropping && personUri)
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: palette.paper,
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
        }}
      >
        <PhotoFraming
          uri={personUri}
          onCancel={() => setCropping(false)}
          onApply={(uri) => {
            setCropping(false);
            onCrop(uri);
          }}
        />
      </View>
    );
  return (
    <Mirror
      insets={insets}
      pictures={personUri ? [personUri] : []}
      shown={personUri}
      label={copy.personLabel}
      onClose={onClose}
      // The guide starts under the close button.
      overlay={personUri ? null : <Viewfinder top={insets.top + 72} />}
    >
      <TrayTitle>{personUri ? copy.startTitle : copy.photoTitle}</TrayTitle>
      {personUri ? (
        <>
          <MagicButton label={copy.autoLook} onPress={onAuto} />
          {notice ? (
            <Text
              accessibilityRole="alert"
              style={[s.subtitle, styles.privacy]}
            >
              {notice}
            </Text>
          ) : null}
          <Button
            secondary
            label={copy.pickMine}
            onPress={onKeep}
            style={styles.main}
          />
          <QuietLink
            label={copy.changeMyPhoto}
            onPress={() => setChanging((value) => !value)}
          />
        </>
      ) : null}
      {!personUri || changing ? (
        <>
          <Button
            secondary={!!personUri}
            label={t.photo.take}
            disabled={picking}
            onPress={() => onPick(true)}
            style={styles.main}
          />
          <QuietLink
            label={copy.choosePhoto}
            disabled={picking}
            onPress={() => onPick(false)}
          />
          {personUri ? (
            <QuietLink
              label={copy.cropPhoto}
              onPress={() => setCropping(true)}
            />
          ) : null}
        </>
      ) : null}
      {error ? (
        <Text
          accessibilityRole="alert"
          style={{ color: palette.rust, fontSize: 13, textAlign: 'center' }}
        >
          {error}
        </Text>
      ) : (
        <Text style={[s.subtitle, styles.privacy]}>
          {personUri ? copy.photoSaved : copy.photoPrivacy}
        </Text>
      )}
    </Mirror>
  );
}

const styles = StyleSheet.create({
  frame: {
    position: 'absolute',
    left: 46,
    right: 46,
    // Ends above Chama's bubble, however short the screen.
    bottom: 184,
    alignItems: 'center',
    justifyContent: 'center',
  },
  corner: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderWidth: 3,
    borderRadius: 4,
    opacity: 0.45,
  },
  frameText: {
    fontSize: 12,
    letterSpacing: 2,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  say: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  main: { minHeight: 56, borderRadius: 28 },
  privacy: { fontSize: 12, lineHeight: 18, textAlign: 'center' },
});
