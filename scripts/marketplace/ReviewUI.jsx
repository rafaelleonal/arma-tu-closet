import React from 'react';
import {
  View,
  Text,
  Pressable,
  Image,
  useWindowDimensions,
} from 'react-native';
import { useI18n } from '../../src/i18n';
import { marketReview as es } from '../../src/i18n/marketReview.es';
import { marketReview as en } from '../../src/i18n/marketReview.en';
import { useUI } from '../../src/components/ui';
import { WardrobeIcon } from '../../src/components/WardrobeIcon';
import { Sticker } from '../../src/components/Sticker';
import { seedWardrobe } from '../../src/domain';

export const row = { flexDirection: 'row', alignItems: 'center' };
export const center = { alignItems: 'center', justifyContent: 'center' };
export function useReview() {
  const { t, language } = useI18n();
  const { palette: p } = useUI();
  const { width, height } = useWindowDimensions();
  const w = Math.floor(Math.min(width - (width < 360 ? 32 : 40), 438));
  return {
    p,
    c: language === 'en' ? en : es,
    t,
    w,
    short: height < 706,
    height,
    language,
  };
}
export function Label({
  children,
  muted,
  bold,
  size = 15,
  style,
  heading = false,
  ...rest
}) {
  const { palette: p } = useUI();
  return (
    <Text
      accessibilityRole={heading ? 'header' : undefined}
      style={{
        color: muted ? p.muted : p.ink,
        fontSize: size,
        lineHeight: Math.round(size * 1.29),
        fontWeight: bold ? '600' : '400',
        letterSpacing: size >= 24 ? -0.9 : size >= 17 ? -0.35 : 0,
        flexShrink: 1,
        ...style,
      }}
      {...rest}
    >
      {children}
    </Text>
  );
}
export function Icon({ name, size = 20, muted = false }) {
  const { palette: p } = useUI();
  return (
    <WardrobeIcon name={name} size={size} color={muted ? p.muted : p.rust} />
  );
}
export function Tap({
  children,
  onPress,
  label,
  style,
  selected,
  disabled = false,
  ...rest
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { selected }}
      disabled={disabled}
      aria-pressed={selected}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 44,
        opacity: disabled ? 0.45 : pressed ? 0.68 : 1,
        ...style,
      })}
      {...rest}
    >
      {children}
    </Pressable>
  );
}
export function Action({
  title,
  icon,
  onPress,
  quiet = false,
  disabled = false,
}) {
  const { p } = useReview();
  return (
    <Tap
      disabled={disabled}
      label={title}
      onPress={onPress}
      style={{
        ...row,
        ...center,
        gap: 9,
        backgroundColor: quiet ? 'transparent' : p.rust,
        minHeight: quiet ? 46 : 54,
        borderRadius: 29,
        paddingHorizontal: 13,
        paddingVertical: 8,
      }}
    >
      {icon && (
        <WardrobeIcon name={icon} color={quiet ? p.rust : p.onInk} size={21} />
      )}
      <Label
        size={16}
        bold={!quiet}
        style={{ color: quiet ? p.rust : p.onInk, textAlign: 'center' }}
      >
        {title}
      </Label>
    </Tap>
  );
}
export function Back({ go, title, right }) {
  const { t } = useReview();
  return (
    <View style={{ ...row, minHeight: 50 }}>
      <Tap
        onPress={go}
        label={t.common.back}
        style={{ width: 44, ...center, marginLeft: -10 }}
      >
        <Icon name="back" size={24} />
      </Tap>
      <Label heading size={20} bold style={{ flex: 1 }}>
        {title}
      </Label>
      {right}
    </View>
  );
}
export function Garment({
  id = 'jacket-denim',
  size,
  wide = size,
  rotate = 0,
}) {
  const item = seedWardrobe.find((i) => i.id === 'demo2-' + id);
  return (
    <Sticker item={item} maxWidth={wide} maxHeight={size} rotate={rotate} />
  );
}

const pairs = [
  require('../../assets/demo/market-dress-pair.png'),
  require('../../assets/demo/market-jeans-pair.png'),
];
// Each pair is a single photo sheet, split at 50%. The frame stays fixed.
export function Portrait({ index, coat = false, height, round = 26, wide }) {
  const { c } = useReview();
  const width = wide || Math.ceil(height / 2);
  const src = pairs[index];
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={c.alt[index] + ', ' + (coat ? c.with : c.without)}
      testID={'portrait-' + index + '-' + Number(coat)}
      style={{ width, height, overflow: 'hidden', borderRadius: round }}
    >
      <Image
        source={src}
        accessible={false}
        resizeMode="contain"
        fadeDuration={0}
        style={{
          position: 'absolute',
          width: 2 * width,
          height: 2 * width,
          top: 0,
          left: coat ? -width : 0,
        }}
      />
    </View>
  );
}
