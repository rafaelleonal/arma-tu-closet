import React from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FloatingCompanion } from '../Companion';
import { MotionPressable } from '../Feedback';
import { WardrobeIcon } from '../WardrobeIcon';
import { useCopy } from '../../i18n';
import { GlassLabel } from '../try-on/SceneControls';
import { useUI } from '../ui';

type Icon = React.ComponentProps<typeof WardrobeIcon>['name'];
export type SceneAction = { icon: Icon; label: string; onPress: () => void };

/** One picture that takes the room there is, and under it what Tenue says and what to do. */
export function Scene({
  title,
  onBack,
  actions = [],
  picture,
  children,
}: {
  title: string;
  onBack?: () => void;
  actions?: SceneAction[];
  picture: React.ReactNode;
  children: React.ReactNode;
}) {
  // Read here: the host's window has no provider of its own, so it comes from outside.
  const insets = useSafeAreaInsets();
  const { palette: p } = useUI();
  const t = useCopy();
  const side = Math.max(1, actions.length) * 44;
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: p.paper,
        paddingTop: insets.top + 4,
        paddingBottom: insets.bottom + 12,
        paddingHorizontal: 16,
        width: '100%',
        maxWidth: 620,
        alignSelf: 'center',
        gap: 12,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ width: side, alignItems: 'flex-start' }}>
          {onBack && (
            <IconButton icon="back" label={t.common.back} onPress={onBack} />
          )}
        </View>
        <Text
          accessibilityRole="header"
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
          style={{
            flex: 1,
            textAlign: 'center',
            fontSize: 22,
            fontWeight: '600',
            letterSpacing: -0.6,
            color: p.ink,
          }}
        >
          {title}
        </Text>
        <View
          style={{
            width: side,
            flexDirection: 'row',
            justifyContent: 'flex-end',
          }}
        >
          {actions.map((action) => (
            <IconButton key={action.label} {...action} />
          ))}
        </View>
      </View>
      {picture}
      {children}
    </View>
  );
}

export function IconButton({ icon, label, onPress }: SceneAction) {
  const { palette: p } = useUI();
  return (
    <MotionPressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={{
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <WardrobeIcon name={icon} size={22} color={p.ink} />
    </MotionPressable>
  );
}

export function Frame({
  children,
  handlers,
}: {
  children: React.ReactNode;
  handlers?: object;
}) {
  const { palette: p } = useUI();
  return (
    <View
      {...handlers}
      style={{
        flex: 1,
        minHeight: 160,
        borderRadius: 26,
        overflow: 'hidden',
        backgroundColor: p.art,
      }}
    >
      {children}
    </View>
  );
}

/** Tenue beside two short lines, always with the look the person chose. */
export function Says({
  say,
  hint,
  mood,
  size = 88,
  live,
  children,
}: {
  say: string;
  hint?: string;
  mood?: React.ComponentProps<typeof FloatingCompanion>['mood'];
  size?: number;
  /** Read aloud when it changes by itself. */
  live?: boolean;
  children?: React.ReactNode;
}) {
  const { palette: p } = useUI();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <FloatingCompanion size={size} mood={mood} />
      <View
        style={{ flex: 1, gap: 2 }}
        accessibilityLiveRegion={live ? 'polite' : undefined}
      >
        <Text
          style={{
            fontSize: 20,
            lineHeight: 25,
            fontWeight: '600',
            letterSpacing: -0.4,
            color: p.ink,
          }}
        >
          {say}
        </Text>
        {!!hint && (
          <Text style={{ fontSize: 15, lineHeight: 20, color: p.muted }}>
            {hint}
          </Text>
        )}
        {children}
      </View>
    </View>
  );
}

/** A quiet action with its icon, two to a row. */
export function Tool({ icon, label, onPress }: SceneAction) {
  const { palette: p } = useUI();
  return (
    <MotionPressable
      accessibilityRole="button"
      onPress={onPress}
      style={{
        flex: 1,
        minHeight: 48,
        paddingHorizontal: 10,
        paddingVertical: 8,
        borderRadius: 17,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: p.wash,
      }}
    >
      <WardrobeIcon name={icon} size={19} color={p.ink} />
      <Text
        style={{
          fontSize: 15,
          fontWeight: '600',
          color: p.ink,
          flexShrink: 1,
          textAlign: 'center',
        }}
      >
        {label}
      </Text>
    </MotionPressable>
  );
}

export function MainAction({
  label,
  onPress,
  icon,
  disabled,
  secondary,
  grow,
}: {
  label: string;
  onPress: () => void;
  icon?: Icon;
  disabled?: boolean;
  secondary?: boolean;
  grow?: boolean;
}) {
  const { palette: p } = useUI();
  const color = secondary ? p.ink : p.onInk;
  return (
    <MotionPressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={{
        flex: grow ? 1 : undefined,
        minHeight: 54,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 27,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        opacity: disabled ? 0.5 : 1,
        backgroundColor: secondary ? p.white : p.ink,
        borderWidth: secondary ? 1 : 0,
        borderColor: p.line,
      }}
    >
      {icon && <WardrobeIcon name={icon} size={21} color={color} />}
      <Text
        style={{
          fontSize: 16,
          fontWeight: '600',
          color,
          flexShrink: 1,
          textAlign: 'center',
        }}
      >
        {label}
      </Text>
    </MotionPressable>
  );
}

/** A label at the foot of the picture, where it never covers a face. */
export function FootLabel({ text }: { text: string }) {
  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 60 }}
    >
      <GlassLabel text={text} />
    </View>
  );
}
