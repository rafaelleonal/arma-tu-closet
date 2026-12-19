import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useUI } from '../ui';
import { MotionPressable } from '../Feedback';
import { useTheme } from '../../theme/ThemeProvider';

export function Caption({
  children,
  strong = false,
}: {
  children: React.ReactNode;
  strong?: boolean;
}) {
  const { palette: p } = useUI();
  return (
    <Text
      style={{
        textAlign: 'center',
        color: strong ? p.ink : p.muted,
        fontSize: strong ? 17 : 13,
        fontWeight: strong ? '600' : '400',
        lineHeight: strong ? 23 : 18,
      }}
    >
      {children}
    </Text>
  );
}

export function Action({
  label,
  onPress,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const { isDark, palette: p } = useTheme();
  return (
    <MotionPressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={{
        width: '100%',
        minHeight: 54,
        borderRadius: 32,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        backgroundColor: isDark ? p.rust : p.ink,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <Text
        style={{
          color: p.onInk,
          fontSize: 17,
          fontWeight: '700',
          textAlign: 'center',
        }}
      >
        {label}
      </Text>
    </MotionPressable>
  );
}
export function Option({
  selected,
  label,
  onPress,
  icon,
  segment = false,
}: {
  selected: boolean;
  label: string;
  onPress: () => void;
  icon?: React.ReactNode;
  segment?: boolean;
}) {
  const { palette: p } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={{
        flex: 1,
        minHeight: segment ? 44 : 60,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 7,
        paddingHorizontal: 8,
        borderRadius: segment ? 24 : 16,
        borderWidth: segment ? 0 : 2,
        borderColor: selected ? p.rust : p.line,
        backgroundColor: segment && selected ? p.rust : 'transparent',
      }}
    >
      {icon}
      <Text
        style={{
          color: segment && selected ? p.onInk : p.ink,
          fontSize: 15,
          flexShrink: 1,
          textAlign: 'center',
          fontWeight: selected ? '700' : '500',
        }}
      >
        {label}
      </Text>
      {!segment && selected && <Text style={{ color: p.rust }}>✓</Text>}
    </Pressable>
  );
}
export function Row({ children }: { children: React.ReactNode }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
      }}
    >
      {children}
    </View>
  );
}
