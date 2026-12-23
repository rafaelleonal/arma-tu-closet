import React from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { useCopy } from '../../i18n';
import { WardrobeIcon } from '../WardrobeIcon';
import { useUI } from '../ui';

const row = { flexDirection: 'row', alignItems: 'center' } as const;
export function Again({ onPress }: { onPress: () => void }) {
  const { palette: p } = useUI();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        ...row,
        gap: 6,
        justifyContent: 'center',
        minHeight: 46,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <WardrobeIcon name="plus" color={p.rust} size={18} />
      <Text
        style={{
          color: p.rust,
          fontWeight: '500',
          fontSize: 15,
          flexShrink: 1,
        }}
      >
        {useCopy().purchase.again}
      </Text>
    </Pressable>
  );
}
export function Pager({
  index,
  count,
  move,
}: {
  index: number;
  count: number;
  move: (step: number) => void;
}) {
  const c = useCopy().purchase;
  const { palette: p } = useUI();
  if (count < 2) return null;
  const arrow = (prev: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={prev ? c.previous : c.next}
      onPress={() => move(prev ? -1 : 1)}
      style={({ pressed }) => ({
        width: 48,
        height: 48,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 24,
        backgroundColor: pressed ? p.wash : 'transparent',
      })}
    >
      <WardrobeIcon name={prev ? 'back' : 'next'} size={20} color={p.rust} />
    </Pressable>
  );
  return (
    <View style={{ ...row, alignSelf: 'center', gap: 16 }}>
      {arrow(true)}
      <View
        accessible
        accessibilityLiveRegion="polite"
        accessibilityLabel={c.option(index + 1, count)}
        style={{ ...row, gap: 7 }}
      >
        {Array.from({ length: count }, (_, i) => (
          <View
            key={i}
            style={{
              width: 7,
              height: 7,
              borderRadius: 4,
              backgroundColor: p.rust,
              opacity: i === index ? 1 : 0.21,
            }}
          />
        ))}
      </View>
      {arrow(false)}
    </View>
  );
}

type TrayProps = {
  title: string;
  caption?: string;
  label?: string;
  toggle?: () => void;
  details?: () => void;
  image: React.ReactNode;
};
export function PieceTray({
  title,
  caption,
  label,
  toggle,
  details,
  image,
}: TrayProps) {
  const { palette: p } = useUI();
  const c = useCopy().purchase;
  const { width, fontScale } = useWindowDimensions();
  const showIcon = Boolean(details) || width / fontScale >= 365;
  const summary = (
    <>
      {showIcon && image}
      <View style={{ width: 0, flexGrow: 1, minWidth: 0, gap: 2 }}>
        <Text
          numberOfLines={2}
          accessibilityLiveRegion="polite"
          style={{
            fontSize: 17,
            lineHeight: 22,
            letterSpacing: -0.38,
            color: p.ink,
            fontWeight: '600',
          }}
        >
          {title}
        </Text>
        {caption && (
          <Text style={{ fontSize: 14, lineHeight: 19, color: p.muted }}>
            {caption}
          </Text>
        )}
      </View>
      {details && <WardrobeIcon name="next" size={15} color={p.muted} />}
    </>
  );
  const info = {
    ...row,
    gap: 10,
    flexGrow: 1,
    flexBasis: 105,
    minHeight: 52,
  } as const;
  return (
    <View
      style={{
        ...row,
        flexWrap: 'wrap',
        gap: 12,
        borderRadius: 36,
        backgroundColor: p.white,
        padding: 11,
        paddingLeft: 16,
        boxShadow: '0px 4px 22px rgba(28, 34, 51, 0.08)',
      }}
    >
      {details ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={[title, caption, c.details].join('. ')}
          onPress={details}
          style={({ pressed }) => ({ ...info, opacity: pressed ? 0.55 : 1 })}
        >
          {summary}
        </Pressable>
      ) : (
        <View style={info}>{summary}</View>
      )}
      {toggle && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label + ' · ' + title}
          onPress={toggle}
          style={({ pressed }) => ({
            backgroundColor: p.wash,
            minHeight: 46,
            minWidth: width < 360 ? 76 : 90,
            flexShrink: 1,
            borderRadius: 26,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: width < 360 ? 13 : 18,
            paddingVertical: 10,
            opacity: pressed ? 0.74 : 1,
          })}
        >
          <Text
            style={{
              color: p.rust,
              fontSize: 16,
              lineHeight: 21,
              textAlign: 'center',
              fontWeight: '600',
            }}
          >
            {label}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
