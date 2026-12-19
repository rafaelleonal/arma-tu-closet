import { HairLink } from '../hair/Entry';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useCopy } from '../../i18n';
import { useUI } from '../ui';

import { MotionPressable } from '../Feedback';
import { WardrobeIcon } from '../WardrobeIcon';
import type { StudioProps } from './PickStage';
import { MAX_SELECTED } from './session';
import type { useStudio } from './useStudio';

export function Link({
  label,
  onPress,
  icon,
  selected = false,
}: {
  label: string;
  onPress: () => void;
  icon?: string;
  selected?: boolean;
}) {
  const { palette: p } = useUI();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={s.hit}
    >
      <Text
        style={{
          color: p.ink,
          fontSize: icon ? 22 : 14,
          fontWeight: selected ? '700' : '500',
          textAlign: 'center',
        }}
      >
        {icon ?? label}
      </Text>
    </Pressable>
  );
}
export function Primary({
  label,
  onPress,
  disabled = false,
  heart = false,
  icon,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  heart?: boolean;
  icon?: 'mirror' | 'photo';
}) {
  const { palette: p } = useUI();
  return (
    <MotionPressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={[s.primary, { backgroundColor: disabled ? p.muted : p.ink }]}
    >
      {icon && <WardrobeIcon name={icon} color={p.onInk} />}
      {heart && (
        <Svg width={19} height={19} viewBox="0 0 24 24">
          <Path
            d="M12 21L3 12C-2 5 7 0 12 6C17 0 26 5 21 12Z"
            stroke={p.onInk}
            strokeWidth={1.8}
            fill="none"
          />
        </Svg>
      )}
      <Text
        style={{
          fontSize: 14,
          fontWeight: '600',
          textAlign: 'center',
          flexShrink: 1,
          color: p.onInk,
        }}
      >
        {label}
      </Text>
    </MotionPressable>
  );
}
export function MoreOptions({
  flow,
  studio,
  onBack,
  onSaved,
}: {
  flow: StudioProps;
  studio: ReturnType<typeof useStudio>;
  onBack: () => void;
  onSaved: () => void;
}) {
  const t = useCopy();
  const c = t.tryOn;
  const { palette: p } = useUI();
  const { look, actions } = studio;
  const result = look && flow.session.variants[look.key];
  function run(fn: () => void) {
    return () => {
      onBack();
      fn();
    };
  }
  return (
    <ScrollView
      contentContainerStyle={{ gap: 8, paddingTop: 10, paddingHorizontal: 16 }}
    >
      <Text
        style={{
          color: p.ink,
          fontSize: 24,
          fontWeight: '600',
          letterSpacing: -1,
        }}
      >
        {c.lens}
      </Text>
      {flow.onSaved && !!flow.saved?.length && (
        <Link label={c.openSaved} onPress={onSaved} />
      )}
      <HairLink
        activeKey={look?.key}
        insets={flow.insets}
        session={flow.session}
      />
      <Link label={c.mix} onPress={run(actions.onMix)} />
      {studio.closet && <BuilderOptions studio={studio} run={run} />}
      {look && result?.status === 'ready' && !result.simulated && (
        <Link label={c.asBase} onPress={run(() => flow.onBase(look))} />
      )}
      {flow.session.originalUri !== flow.session.personUri && (
        <Link label={c.resetBase} onPress={run(flow.onResetBase)} />
      )}
      <Link
        label={c.changeMyPhoto}
        onPress={run(() => flow.onRetake(studio.looks))}
      />
      <Link label={t.common.back} selected onPress={onBack} />
    </ScrollView>
  );
}
const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  hit: {
    minWidth: 44,
    minHeight: 46,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: {
    flexGrow: 1,
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    minHeight: 52,
    borderRadius: 30,
    paddingHorizontal: 12,
  },
});

function BuilderOptions({
  studio,
  run,
}: {
  studio: ReturnType<typeof useStudio>;
  run: (fn: () => void) => () => void;
}) {
  const { options, look, actions } = studio;
  const t = useCopy();
  const c = t.tryOn;
  return (
    <>
      {options.count < MAX_SELECTED && (
        <Link label={c.addOption} onPress={run(options.onAdd)} />
      )}
      {options.count > 1 && (
        <Link label={c.removeOption} onPress={run(options.onRemove)} />
      )}
      {look && !actions.saved && (
        <Link label={t.outfit.save} onPress={run(actions.onSave)} />
      )}
    </>
  );
}
