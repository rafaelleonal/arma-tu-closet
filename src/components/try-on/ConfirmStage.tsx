import React from 'react';
import * as AppleAuthentication from 'expo-apple-authentication';
import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
} from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';
import type { TryOnErrorCode, TryOnRoute } from '../../ai/tryOn';
import { useCopy } from '../../i18n';
import { useTheme } from '../../theme/ThemeProvider';
import { useUI } from '../ui';
import { MotionPressable } from '../Feedback';
import { Tenue } from '../Tenue';

import { ConfirmSelection, PhotoNotice } from './ConfirmSelection';
import { photosOf, type TryOnGarment } from './session';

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
  extra,
  backLabel,
  signedIn,
  signing,
  signInFailed,
  onSignIn,
  onSend,
  onBack,
}: {
  insets: EdgeInsets;
  route: TryOnRoute;
  personUri: string;
  /** The garments this confirmation sends; one already made is not sent again. */
  garments: TryOnGarment[];
  error?: TryOnErrorCode;
  /** What else this confirmation covers, when it is more than one sending. */
  extra?: string;
  backLabel?: string;
  /** False when this route sends photos and there is no session yet: sign in comes first. */
  signedIn: boolean;
  signing: boolean;
  signInFailed: boolean;
  onSignIn: () => void;
  onSend: () => void;
  onBack: () => void;
}) {
  const { palette, s } = useUI();
  const { isDark } = useTheme();
  const t = useCopy();
  const copy = t.tryOn;
  const { height } = useWindowDimensions();
  // Show the source photos that will leave, including backgrounds hidden by closet cutouts.
  const photos = [...new Set([personUri, ...garments.flatMap(photosOf)])];
  return (
    <ScrollView
      style={{
        flexGrow: 0,
        maxHeight: Math.max(120, height - insets.top - insets.bottom - 230),
      }}
      contentContainerStyle={{ gap: 16 }}
    >
      <ConfirmSelection photos={photos} backLabel={backLabel} onBack={onBack} />
      <PhotoNotice route={route} count={photos.length} />
      {extra ? (
        <Text style={{ color: palette.ink, fontSize: 14, lineHeight: 20 }}>
          {extra}
        </Text>
      ) : null}
      {error || signInFailed ? (
        <Text
          accessibilityRole="alert"
          style={{ color: palette.rust, fontSize: 14 }}
        >
          {signInFailed ? copy.signInFailed : error && copy.errors[error]}
        </Text>
      ) : null}
      {signedIn ? (
        <MotionPressable
          accessibilityRole="button"
          onPress={onSend}
          style={({ pressed }) => [
            s.button,
            styles.main,
            pressed && { opacity: 0.72 },
          ]}
        >
          <Tenue
            size={25}
            colors={{ rust: palette.onInk, paper: palette.ink }}
          />
          <Text
            style={[
              s.buttonText,
              { fontSize: 16, flexShrink: 1, textAlign: 'center' },
            ]}
          >
            {route.simulated ? copy.simulatedSend : copy.send(garments.length)}
          </Text>
        </MotionPressable>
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  main: { minHeight: 56, borderRadius: 28 },
});
