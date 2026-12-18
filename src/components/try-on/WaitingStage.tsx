import React, { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { useCopy } from '../../i18n';
import { useFeedback } from '../Feedback';
import { Button, useUI } from '../ui';
import { garmentStatus, selectedGarments, type TryOnSession } from './session';
import { GarmentArt, Tile } from './Tile';
import { TenueOrbit } from './waiting/TenueOrbit';

/** Seconds each line stays before the next one. */
const MESSAGE_MS = 3000;

/**
 * The wait as its own moment: Tenue floats while the clothes on their way circle around it, and
 * a line changes every few seconds. Each look says when it is ready and can be opened while the
 * others are still on their way. There is always a way out.
 */
export function WaitingStage({
  session,
  insets,
  onView,
  onCancel,
  onClose,
}: {
  session: TryOnSession;
  insets: EdgeInsets;
  onView: (key: string) => void;
  onCancel: () => void;
  onClose: () => void;
}) {
  const { palette, s } = useUI();
  const copy = useCopy().tryOn;
  const looks = selectedGarments(session);
  const parts = looks.flatMap((look) => look.parts ?? [look]);
  const ready = looks.filter(
    (look) => garmentStatus(session, look.key) === 'ready',
  );
  const messages = [
    ...parts.slice(0, 2).map((part) => copy.waitingPart(part.name)),
    ...copy.waitingSteps,
  ];
  const message = useRotating(messages.length);
  return (
    <View style={[styles.screen, { backgroundColor: palette.paper }]}>
      {session.personUri ? (
        <Image
          accessible={false}
          source={{ uri: session.personUri }}
          blurRadius={30}
          resizeMode="cover"
          style={[StyleSheet.absoluteFill, { opacity: 0.16 }]}
        />
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={copy.cancel}
        onPress={onClose}
        style={[
          styles.close,
          {
            top: insets.top + 12,
            backgroundColor: palette.white,
            borderColor: palette.line,
          },
        ]}
      >
        <Svg width={14} height={14} viewBox="0 0 14 14">
          <Path
            d="M2 2l10 10M12 2L2 12"
            stroke={palette.ink}
            strokeWidth={2}
            strokeLinecap="round"
          />
        </Svg>
      </Pressable>
      <View style={[styles.body, { paddingTop: insets.top + 84 }]}>
        <TenueOrbit garments={parts} />
        <View accessibilityLiveRegion="polite" style={styles.messages}>
          <Text style={[styles.message, { color: palette.ink }]}>
            {messages[message % messages.length]}
          </Text>
          <Text style={[s.subtitle, styles.center]}>
            {ready.length
              ? copy.progress(ready.length, looks.length)
              : copy.generatingHint}
          </Text>
        </View>
        <View style={styles.tiles}>
          {looks.map((look) => {
            const done = garmentStatus(session, look.key) === 'ready';
            return (
              <Tile
                key={look.key}
                width={78}
                height={88}
                art={<GarmentArt garment={look} />}
                label={look.name}
                selected={done}
                status={done ? 'ready' : 'pending'}
                disabled={!done}
                onPress={() => onView(look.key)}
              />
            );
          })}
        </View>
      </View>
      <View style={[styles.actions, { paddingBottom: insets.bottom + 16 }]}>
        {ready.length ? (
          <Button
            label={copy.seeFirst}
            onPress={() => onView(ready[0].key)}
            style={styles.main}
          />
        ) : null}
        <Button secondary label={copy.cancel} onPress={onCancel} />
      </View>
    </View>
  );
}

/** The index of the line on screen; it moves on every few seconds, even with less motion. */
function useRotating(count: number) {
  const { reduceMotion } = useFeedback();
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (count < 2) return;
    const timer = setInterval(
      () => setIndex((value) => (value + 1) % count),
      reduceMotion ? MESSAGE_MS * 2 : MESSAGE_MS,
    );
    return () => clearInterval(timer);
  }, [count, reduceMotion]);
  return index;
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: 'hidden' },
  close: {
    position: 'absolute',
    left: 18,
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  body: { flex: 1, alignItems: 'center', paddingHorizontal: 24, gap: 18 },
  messages: { alignItems: 'center', gap: 6, minHeight: 64 },
  message: {
    fontSize: 22,
    fontWeight: '600',
    letterSpacing: -0.4,
    textAlign: 'center',
  },
  center: { textAlign: 'center', fontSize: 14 },
  tiles: { flexDirection: 'row', gap: 10, justifyContent: 'center' },
  actions: { paddingHorizontal: 22, gap: 10 },
  main: { minHeight: 52, borderRadius: 26 },
});
