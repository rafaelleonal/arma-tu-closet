import React from 'react';
import { Text, View, StyleSheet, Pressable, Animated } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useCopy } from '../../i18n';
import { useUI } from '../ui';
import { useArrival } from '../onboarding/motion';
import { MotionPressable } from '../Feedback';
import { WardrobeIcon } from '../WardrobeIcon';

export function Heart({
  saved,
  onPress,
  disabled,
}: {
  saved: boolean;
  onPress: () => void;
  disabled?: boolean;
}) {
  const t = useCopy();
  const { palette: p } = useUI();
  const beat = useArrival(Number(saved), 320);
  return (
    <MotionPressable
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={saved ? t.outfit.unsave : t.outfit.save}
      accessibilityState={{ selected: saved, disabled }}
      onPress={onPress}
      style={[styles.heart, { backgroundColor: p.white }]}
    >
      <Animated.View
        style={{
          transform: [
            {
              scale: beat.interpolate({
                inputRange: [0, 0.52, 1],
                outputRange: [0.87, 1.13, 1],
              }),
            },
          ],
        }}
      >
        <Svg width={21} height={21} viewBox="0 0 24 24">
          <Path
            d="M12 21L3 12C-2 5 7 0 12 6C17 0 26 5 21 12Z"
            stroke={saved ? p.rust : p.ink}
            fill={saved ? p.rust : 'none'}
            strokeWidth={1.8}
          />
        </Svg>
      </Animated.View>
    </MotionPressable>
  );
}

export function Pages({
  index,
  count,
  move,
}: {
  index: number;
  count: number;
  move: (step: number) => void;
}) {
  const t = useCopy().tryOn;
  const { palette: p } = useUI();
  if (count <= 1) return null;
  return (
    <>
      {[-1, 1].map((d) => (
        <Pressable
          key={d}
          accessibilityRole="button"
          accessibilityLabel={d < 0 ? t.previousOutfit : t.nextOutfit}
          onPress={() => move(d)}
          style={[styles.arrow, d < 0 ? { left: 1 } : { right: 1 }]}
        >
          <View
            style={{
              backgroundColor: p.white,
              borderRadius: 17,
              width: 34,
              height: 34,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <WardrobeIcon name={d < 0 ? 'back' : 'next'} color={p.ink} />
          </View>
        </Pressable>
      ))}
      <View
        pointerEvents="none"
        accessible
        accessibilityLabel={t.position(index + 1, count)}
        style={styles.pages}
      >
        {count > 6 ? (
          <Text style={styles.text}>
            {index + 1} / {count}
          </Text>
        ) : (
          Array.from({ length: count }, (_, i) => (
            <View
              key={i}
              style={{
                backgroundColor: 'white',
                height: 5,
                width: i === index ? 16 : 5,
                opacity: i === index ? 1 : 0.55,
                borderRadius: 6,
              }}
            />
          ))
        )}
      </View>
    </>
  );
}

export function GlassLabel({
  text,
  onPress,
  low,
  icon,
}: {
  text: string;
  onPress?: () => void;
  low?: boolean;
  icon?: 'mirror' | 'photo';
}) {
  const { palette: p } = useUI();
  const label = (
    <>
      {icon && (
        <WardrobeIcon name={icon} color={low ? p.ink : 'white'} size={14} />
      )}
      <Text style={[styles.text, low && { color: p.ink }]}>{text}</Text>
    </>
  );
  if (!onPress)
    return (
      <View pointerEvents="none" style={[styles.label, { top: 14 }]}>
        {label}
      </View>
    );
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      hitSlop={8}
      style={[
        styles.label,
        low ? { bottom: 14, backgroundColor: p.white } : { top: 14 },
      ]}
    >
      {label}
    </Pressable>
  );
}
export function Reveal({
  cue,
  children,
}: {
  cue: string;
  children: React.ReactNode;
}) {
  const value = useArrival(cue, 380, 65);
  return (
    <Animated.View
      style={{
        opacity: value,
        transform: [
          {
            translateY: value.interpolate({
              inputRange: [0, 1],
              outputRange: [10, 0],
            }),
          },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}
const styles = StyleSheet.create({
  heart: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrow: {
    position: 'absolute',
    top: '50%',
    marginTop: -22,
    alignItems: 'center',
    justifyContent: 'center',
    width: 44,
    height: 44,
    borderRadius: 22,
    opacity: 0.9,
  },
  pages: {
    position: 'absolute',
    bottom: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#17131c99',
    borderRadius: 22,
    paddingVertical: 7,
    paddingHorizontal: 9,
  },
  label: {
    flexDirection: 'row',
    gap: 5,
    alignItems: 'center',
    position: 'absolute',
    left: 12,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 24,
    backgroundColor: '#18151bb8',
    maxWidth: '70%',
  },
  text: { color: 'white', fontSize: 12, fontWeight: '500' },
});
