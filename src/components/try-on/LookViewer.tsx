import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
  type ScrollViewInstance,
} from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';
import { useCopy } from '../../i18n';
import { Tenue } from '../Tenue';
import { useFeedback } from '../Feedback';
import { useUI } from '../ui';
import { CompareControls } from './CompareControls';
import { PhotoBadge } from './Mirror';

export interface Look {
  key: string;
  name: string;
  source: ImageSourcePropType;
  thumbnail?: React.ReactNode;
  overlay?: React.ReactNode;
  badge?: string;
}

// Keep the outgoing image opaque under the incoming one until the fade ends.
function Frame({ look, active }: { look: Look; active: boolean }) {
  const { reduceMotion } = useFeedback();
  const [opacity] = useState(() => new Animated.Value(active ? 1 : 0));
  useEffect(() => {
    if (reduceMotion) {
      opacity.setValue(active ? 1 : 0);
      return;
    }
    const animation = Animated.timing(opacity, {
      toValue: active ? 1 : 0,
      duration: active ? 190 : 0,
      delay: active ? 0 : 190,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [active, opacity, reduceMotion]);
  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { opacity, zIndex: active ? 1 : 0 }]}
    >
      <Image
        source={look.source}
        accessible={false}
        resizeMode="contain"
        fadeDuration={0}
        style={styles.photo}
      />
      {look.overlay}
    </Animated.View>
  );
}

export function LookViewer({
  looks,
  current,
  insets,
  onClose,
  onPick,
  split,
  splitBadge,
  children,
}: {
  looks: Look[];
  current: string;
  insets: EdgeInsets;
  onClose: () => void;
  onPick: (key: string) => void;
  split?: React.ReactNode;
  splitBadge?: string;
  children?: React.ReactNode;
}) {
  const { palette } = useUI();
  const t = useCopy();
  const copy = t.tryOn;
  const feedback = useFeedback();
  const [direct, setDirect] = useState(false);
  const [preview, setPreview] = useState(false);
  const rail = useRef<ScrollViewInstance>(null);
  const index = Math.max(
    0,
    looks.findIndex((item) => item.key === current),
  );
  const shown = looks[preview && !split ? 0 : index];
  const badge = split ? splitBadge : shown.badge;
  const showRail = !direct || !!split;
  useEffect(() => {
    if (showRail)
      rail.current?.scrollTo({
        x: Math.max(0, index - 1) * 78,
        animated: !feedback.reduceMotion,
      });
  }, [index, showRail, feedback.reduceMotion]);
  function pick(next: number) {
    const item = looks[(next + looks.length) % looks.length];
    setPreview(false);
    feedback.selection();
    onPick(item.key);
    AccessibilityInfo.announceForAccessibility(copy.viewing(item.name));
  }
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: palette.paper,
        paddingTop: insets.top,
        paddingBottom: insets.bottom + 6,
        paddingLeft: insets.left,
        paddingRight: insets.right,
      }}
    >
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.common.close}
          onPress={onClose}
          style={styles.close}
        >
          <Text style={{ fontSize: 24, color: palette.ink }}>×</Text>
        </Pressable>
        <View style={[styles.modes, { backgroundColor: palette.wash }]}>
          {[copy.carousel, copy.mirror].map((name, i) => {
            const selected = direct === (i === 1);
            return (
              <Pressable
                key={name}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => {
                  setPreview(false);
                  if (split) onPick(current);
                  setDirect(i === 1);
                }}
                style={[
                  styles.mode,
                  selected && { backgroundColor: palette.white },
                ]}
              >
                <Text
                  style={{
                    color: palette.ink,
                    fontSize: 13,
                    fontWeight: selected ? '700' : '400',
                  }}
                >
                  {name}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Tenue size={34} mood={direct ? 'look' : 'neutral'} />
      </View>
      <View
        style={{ flex: 1, backgroundColor: palette.art, overflow: 'hidden' }}
      >
        <Image
          accessible={false}
          source={looks[0].source}
          resizeMode="cover"
          blurRadius={32}
          style={styles.photo}
        />
        <View
          style={StyleSheet.absoluteFill}
          accessible={!split}
          accessibilityRole="image"
          accessibilityLabel={shown.name}
        >
          {looks.map((look) => (
            <Frame key={look.key} look={look} active={look.key === shown.key} />
          ))}
        </View>
        {split ?? (
          <CompareControls
            direct={direct}
            canPreview={index !== 0}
            onPreview={(active) => {
              if (active) onPick(current);
              setPreview(active);
            }}
            onStep={(step) => pick(index + step)}
          />
        )}
        {badge ? (
          <View pointerEvents="none" style={styles.badge}>
            <PhotoBadge label={badge} />
          </View>
        ) : null}
      </View>
      {showRail ? (
        <ScrollView
          ref={rail}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0 }}
          contentContainerStyle={styles.rail}
        >
          {looks.map((look, i) => (
            <Pressable
              key={look.key}
              accessibilityRole="button"
              accessibilityLabel={look.name}
              accessibilityState={{ selected: !split && index === i }}
              onPress={() => pick(i)}
              style={[
                styles.thumb,
                {
                  borderColor:
                    !split && index === i ? palette.rust : 'transparent',
                },
              ]}
            >
              {look.thumbnail ?? (
                <Image
                  source={look.source}
                  accessible={false}
                  style={styles.crop}
                />
              )}
            </Pressable>
          ))}
        </ScrollView>
      ) : null}
      <View style={styles.footer}>
        {!split ? (
          <Text
            style={{
              color: palette.muted,
              textAlign: 'center',
              fontSize: 12,
              marginTop: direct ? 8 : 0,
            }}
          >
            {direct ? copy.mirrorHint : copy.carouselHint}
          </Text>
        ) : null}
        {children}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  // Web otherwise sizes bundled photos by their intrinsic pixel dimensions.
  photo: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 6,
    paddingRight: 16,
    paddingVertical: 6,
  },
  close: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modes: { flexDirection: 'row', borderRadius: 26, padding: 3, flexShrink: 1 },
  mode: {
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 23,
    paddingHorizontal: 14,
    flexShrink: 1,
  },
  badge: { position: 'absolute', left: 10, bottom: 8 },
  rail: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  thumb: {
    width: 70,
    height: 72,
    borderRadius: 12,
    borderWidth: 2,
    overflow: 'hidden',
  },
  crop: { width: '100%', height: '190%', top: '-21%' },
  footer: { paddingHorizontal: 16, gap: 4 },
});
