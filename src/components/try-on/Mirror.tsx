import React, { useMemo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';
import { useCopy } from '../../i18n';
import type { Palette } from '../../theme/ThemeProvider';
import { useUI } from '../ui';

/** How far the tray climbs over the picture, so its round corners sit on the photo. */
const OVERLAP = 28;
export const MIRROR_BLEED = 24;

/** A round control that floats over the photo and keeps its own background on any picture. */
export function FloatingButton({
  label,
  onPress,
  children,
}: {
  label: string;
  onPress: () => void;
  children: React.ReactNode;
}) {
  const { palette } = useUI();
  const styles = useMemo(() => createStyles(palette), [palette]);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.floating, pressed && { opacity: 0.72 }]}
    >
      {children}
    </Pressable>
  );
}

/** A small label over the photo, such as «Vista aproximada». */
export function PhotoBadge({ label }: { label: string }) {
  const { palette } = useUI();
  const styles = useMemo(() => createStyles(palette), [palette]);
  return (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>{label}</Text>
    </View>
  );
}

/**
 * Every screen of the fitting room: the person's photo takes the screen and the choices sit in
 * a tray under it. The whole picture stays visible, with a blurred copy filling what is left,
 * and every picture given stays mounted so switching among them is instant and keeps the frame.
 */
export function Mirror({
  insets,
  pictures,
  shown,
  label,
  onClose,
  action,
  overlay,
  children,
}: {
  insets: EdgeInsets;
  pictures: string[];
  shown?: string;
  /** Says what the picture in view is. */
  label: string;
  onClose: () => void;
  /** A second floating control, opposite to close. */
  action?: React.ReactNode;
  /** Drawn over the picture: an empty state, a scrim, a bubble. */
  overlay?: React.ReactNode;
  /** The tray's content. */
  children: React.ReactNode;
}) {
  const { palette } = useUI();
  const t = useCopy();
  const styles = useMemo(() => createStyles(palette), [palette]);
  return (
    <View style={styles.root}>
      <View style={styles.picture}>
        {shown ? (
          <Image
            accessible={false}
            source={{ uri: shown }}
            blurRadius={28}
            resizeMode="cover"
            style={StyleSheet.absoluteFill}
          />
        ) : null}
        {[...new Set(pictures)].map((uri) => (
          <Image
            key={uri}
            accessible={uri === shown}
            accessibilityLabel={label}
            source={{ uri }}
            resizeMode="contain"
            style={[styles.photo, { opacity: uri === shown ? 1 : 0 }]}
          />
        ))}
        {overlay}
        <View style={[styles.top, { top: insets.top + 12 }]}>
          <FloatingButton label={t.common.close} onPress={onClose}>
            <Text style={styles.close}>×</Text>
          </FloatingButton>
          {action}
        </View>
      </View>
      <View style={[styles.tray, { paddingBottom: insets.bottom + 16 }]}>
        {children}
      </View>
    </View>
  );
}

/** The tray's title; the heading a screen reader lands on. */
export function TrayTitle({
  children,
  trailing,
}: {
  children: React.ReactNode;
  trailing?: React.ReactNode;
}) {
  const { palette } = useUI();
  const styles = useMemo(() => createStyles(palette), [palette]);
  return (
    <View style={styles.titleRow}>
      <Text accessibilityRole="header" style={styles.title}>
        {children}
      </Text>
      {trailing}
    </View>
  );
}

/** A secondary way out that does not compete with the main action. */
export function QuietLink({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const { palette } = useUI();
  const styles = useMemo(() => createStyles(palette), [palette]);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.link,
        (pressed || disabled) && { opacity: 0.5 },
      ]}
    >
      <Text style={styles.linkText}>{label}</Text>
    </Pressable>
  );
}

const createStyles = (palette: Palette) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: palette.paper },
    picture: { flex: 1, backgroundColor: palette.art, overflow: 'hidden' },
    // Above the tray's overlap, so feet are not hidden behind its corners.
    photo: { position: 'absolute', left: 0, right: 0, top: 0, bottom: OVERLAP },
    top: {
      position: 'absolute',
      left: 16,
      right: 16,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    floating: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: palette.white,
      boxShadow: '0px 2px 10px rgba(0, 0, 0, 0.18)',
    },
    close: { fontSize: 24, lineHeight: 28, color: palette.ink },
    badge: {
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 16,
      backgroundColor: palette.floating,
    },
    badgeText: { fontSize: 12, fontWeight: '600', color: palette.ink },
    tray: {
      marginTop: -OVERLAP,
      paddingTop: 18,
      paddingHorizontal: MIRROR_BLEED,
      gap: 12,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      backgroundColor: palette.paper,
      boxShadow: '0px -10px 30px rgba(0, 0, 0, 0.14)',
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      gap: 12,
    },
    title: {
      flexShrink: 1,
      fontSize: 24,
      lineHeight: 30,
      letterSpacing: -0.6,
      color: palette.ink,
    },
    link: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
    linkText: { fontSize: 14, fontWeight: '600', color: palette.rust },
  });
