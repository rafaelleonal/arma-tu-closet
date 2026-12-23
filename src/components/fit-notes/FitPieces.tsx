import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import type { GarmentLabel } from '../../domain/garmentLabel';
import type { FitNote } from '../../storage/fitNotes';
import { WardrobeIcon } from '../WardrobeIcon';
import { useUI } from '../ui';
import { useFitCopy } from './useFitCopy';

export function TagIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" aria-hidden>
      <Path
        d="M3 4.8A1.8 1.8 0 0 1 4.8 3h6.3a2 2 0 0 1 1.4.6l8.1 8.1a1.9 1.9 0 0 1 0 2.7l-6.2 6.2a1.9 1.9 0 0 1-2.7 0l-8.1-8.1a2 2 0 0 1-.6-1.4Z"
        fill="none"
        stroke={color}
        strokeWidth={1.6}
      />
      <Circle
        cx={8}
        cy={8}
        r={1.75}
        stroke={color}
        strokeWidth={1.5}
        fill="none"
      />
    </Svg>
  );
}
export function Action({
  label,
  onPress,
  icon,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  icon?: 'camera' | 'photo' | 'plus' | 'hanger' | 'next';
  disabled?: boolean;
}) {
  const { palette: p } = useUI();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      accessibilityState={{ disabled }}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        minHeight: 48,
        alignItems: 'center',
        gap: 12,
        opacity: disabled || pressed ? 0.56 : 1,
      })}
    >
      {icon && icon !== 'next' && (
        <WardrobeIcon name={icon} color={p.ink} size={21} />
      )}
      <Text
        style={{
          flex: 1,
          fontWeight: '500',
          fontSize: 16,
          lineHeight: 22,
          color: icon ? p.ink : p.rust,
          textAlign: icon ? 'left' : 'center',
        }}
      >
        {label}
      </Text>
      {icon && <WardrobeIcon name="next" color={p.muted} size={16} />}
    </Pressable>
  );
}

export function Summary({
  label,
  fit,
}: {
  label: GarmentLabel;
  fit?: FitNote['fit'];
}) {
  const c = useFitCopy();
  const { palette: p } = useUI();
  const caption = fit ? c.fits[fit] : label.composition;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        paddingVertical: 10,
      }}
    >
      <View
        style={{
          minWidth: 64,
          maxWidth: '36%',
          paddingHorizontal: 10,
          minHeight: 76,
          borderRadius: 14,
          justifyContent: 'center',
          backgroundColor: p.wash,
        }}
      >
        <Text
          style={{
            color: p.ink,
            fontSize: label.size.length > 4 ? 17 : 28,
            letterSpacing: -0.55,
            fontWeight: '600',
            textAlign: 'center',
          }}
        >
          {label.size}
        </Text>
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={{ fontSize: 13, letterSpacing: 0.6, color: p.muted }}>
          {label.brand}
        </Text>
        <Text
          style={{
            color: p.ink,
            fontWeight: '600',
            fontSize: 19,
            letterSpacing: -0.4,
            lineHeight: 24,
          }}
        >
          {label.model}
        </Text>
        {!!caption && (
          <Text style={{ color: p.muted, fontSize: 14, lineHeight: 20 }}>
            {caption}
          </Text>
        )}
      </View>
      {fit && <WardrobeIcon name="next" size={16} color={p.muted} />}
    </View>
  );
}

export function FitQuestion({
  fit,
  onChange,
  title,
}: {
  title?: string;
  fit?: FitNote['fit'];
  onChange: (value: FitNote['fit']) => void;
}) {
  const c = useFitCopy();
  const { palette: p } = useUI();
  return (
    <View style={{ gap: 6, paddingVertical: 4 }}>
      <Text
        accessibilityRole="header"
        style={{
          fontWeight: '600',
          fontSize: 21,
          letterSpacing: -0.55,
          color: p.ink,
        }}
      >
        {title ?? c.how}
      </Text>
      <View accessibilityRole="radiogroup" accessibilityLabel={title ?? c.how}>
        {(['tight', 'right', 'loose'] as const).map((value) => {
          const chosen = fit === value;
          return (
            <Pressable
              accessibilityRole="radio"
              key={value}
              accessibilityState={{ checked: chosen }}
              aria-checked={chosen}
              onPress={() => onChange(value)}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                minHeight: 48,
                paddingHorizontal: 14,
                borderRadius: 16,
                opacity: pressed ? 0.6 : 1,
                backgroundColor: chosen ? p.wash : 'transparent',
              })}
            >
              <View
                style={{
                  width: 21,
                  height: 21,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 11,
                  borderWidth: 1.5,
                  borderColor: chosen ? p.ink : p.muted,
                }}
              >
                {chosen && (
                  <View
                    style={{
                      width: 11,
                      height: 11,
                      borderRadius: 6,
                      backgroundColor: p.ink,
                    }}
                  />
                )}
              </View>
              <Text
                style={{
                  flex: 1,
                  color: p.ink,
                  fontWeight: chosen ? '600' : '400',
                  fontSize: 16,
                  lineHeight: 22,
                }}
              >
                {c.fits[value]}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
