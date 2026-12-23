import { HairLink } from '../hair/Entry';
import React, { useState } from 'react';
import { MagicButton } from './MagicButton';
import { usePhotoFraming } from './PhotoFraming';
import { Platform, StyleSheet, Text, View } from 'react-native';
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
  isOriginal,
  canFrame,
  insets,
  problem,
  picking,
  onPick,
  onKeep,
  onAuto,
  fromToday,
  notice,
  onCrop,
  onClose,
  privacy,
}: {
  privacy?: string;
  personUri?: string;
  isOriginal: boolean;
  canFrame: boolean;
  insets: EdgeInsets;
  problem?: TryOnPhotoProblem;
  picking: boolean;
  onPick: (camera: boolean) => Promise<string | undefined>;
  /** Goes on with the photo already chosen, to pick the clothes by hand. */
  onKeep: () => void;
  /** «Tenue te arma un outfit»: looks from today's ideas. */
  fromToday?: boolean;
  onAuto: (keepFrame: () => void) => void;
  /** Why Tenue could not put a look together, if it could not. */
  notice?: string;
  onCrop: (uri: string) => void;
  onClose: () => void;
}) {
  const { palette, s } = useUI();
  const t = useCopy();
  const copy = t.tryOn;
  const error = photoProblemText(t, problem);
  const photoNote = photoPrivacy(isOriginal, copy);
  const frame = usePhotoFraming(personUri, canFrame);
  const busy = picking || frame.busy;
  const [changing, setChanging] = useState(false);
  const showingPhoto = changing ? false : Boolean(personUri);
  function choose(camera: boolean) {
    setChanging(false);
    void onPick(camera).then((uri) => {
      if (uri) frame.start(uri);
    });
  }
  function keepFrame() {
    const uri = frame.accept();
    if (uri) onCrop(uri);
  }
  return (
    <Mirror
      insets={insets}
      pictures={frame.pictures}
      shown={frame.shown}
      label={copy.personLabel}
      onClose={onClose}
      // The guide starts under the close button.
      overlay={personUri ? null : <Viewfinder top={insets.top + 72} />}
    >
      <TrayTitle>{showingPhoto ? copy.startTitle : copy.photoTitle}</TrayTitle>
      {showingPhoto ? (
        <>
          <MagicButton
            label={startLabel(fromToday, copy)}
            disabled={busy}
            onPress={() => {
              if (fromToday) {
                keepFrame();
                onKeep();
              } else onAuto(keepFrame);
            }}
          />
          {notice ? (
            <Text
              accessibilityRole="alert"
              style={[s.subtitle, styles.privacy]}
            >
              {notice}
            </Text>
          ) : null}
          {!fromToday && (
            <Button
              secondary
              label={copy.pickMine}
              disabled={busy}
              onPress={() => {
                keepFrame();
                onKeep();
              }}
              style={styles.main}
            />
          )}
          <View style={styles.photoActions}>
            {frame.canToggle && (
              <QuietLink
                label={frame.canUndo ? copy.undoFrame : copy.autoFrame}
                disabled={busy}
                onPress={frame.toggle}
              />
            )}
            <QuietLink
              label={copy.changeMyPhoto}
              disabled={busy}
              onPress={() => setChanging(true)}
            />
            <HairLink insets={insets} uri={personUri} disabled={busy} />
          </View>
        </>
      ) : (
        <>
          <Button
            secondary={!!personUri}
            label={t.photo.take}
            disabled={picking}
            onPress={() => choose(true)}
            style={styles.main}
          />
          <View style={styles.photoActions}>
            <QuietLink
              label={copy.choosePhoto}
              disabled={picking}
              onPress={() => choose(false)}
            />
            {!personUri && <HairLink insets={insets} disabled={busy} />}
          </View>
          {personUri ? (
            <QuietLink
              label={copy.cropCancel}
              onPress={() => setChanging(false)}
            />
          ) : null}
        </>
      )}
      {error ? (
        <Text
          accessibilityRole="alert"
          style={{ color: palette.rust, fontSize: 13, textAlign: 'center' }}
        >
          {error}
        </Text>
      ) : null}
      {showingPhoto && <FrameStatus frame={frame} />}
      <Text style={[s.subtitle, styles.privacy]}>
        {privacyText(privacy, showingPhoto, photoNote, copy.photoPrivacy)}
      </Text>
    </Mirror>
  );
}

function FrameStatus({ frame }: { frame: ReturnType<typeof usePhotoFraming> }) {
  const { s } = useUI();
  const copy = useCopy().tryOn;
  if (!frame.busy && !frame.failed) return null;
  return (
    <Text accessibilityLiveRegion="polite" style={[s.subtitle, styles.privacy]}>
      {frame.busy ? copy.framing : copy.noBody}
    </Text>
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
  photoActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-evenly',
    columnGap: 12,
  },
  privacy: { fontSize: 12, lineHeight: 18, textAlign: 'center' },
});

function photoPrivacy(original: boolean, c: Copy['tryOn']) {
  return original && Platform.OS !== 'web' ? c.photoSaved : c.sessionPhoto;
}
function startLabel(fromToday: boolean | undefined, c: Copy['tryOn']) {
  return fromToday ? c.testChosen : c.autoLook;
}

function privacyText(
  custom: string | undefined,
  shown: boolean,
  saved: string,
  initial: string,
) {
  return custom ?? (shown ? saved : initial);
}
