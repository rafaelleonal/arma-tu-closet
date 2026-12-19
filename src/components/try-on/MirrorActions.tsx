import React from 'react';
import { View, Pressable, Text } from 'react-native';
import type { Studio, StudioProps } from './PickStage';
import { useCopy } from '../../i18n';
import { useUI } from '../ui';
import { WardrobeIcon } from '../WardrobeIcon';
import { Primary } from './StudioControls';
import { outfitOf } from './intent';

export function MirrorActions({
  flow,
  studio,
  original,
  onReturn,
  leave,
}: {
  flow: StudioProps;
  studio: Studio;
  original: boolean;
  onReturn: () => void;
  leave: (done: () => void) => void;
}) {
  const t = useCopy(),
    c = t.tryOn;
  const { palette: p } = useUI();
  const { pieces, actions, notice } = studio;
  const { choice, onToday } = flow;
  if (original)
    return (
      <View style={{ height: 108, justifyContent: 'center' }}>
        <View>
          <Primary label={c.backOutfit} onPress={onReturn} />
        </View>
      </View>
    );
  const outfit = Array.isArray(pieces) ? outfitOf(pieces) : undefined;
  const message =
    notice ||
    (flow.saveFailed
      ? c.notKept
      : typeof pieces === 'string'
        ? c.saveMissing[pieces]
        : '');
  const worn = outfit && choice?.isWorn(outfit);
  async function decide() {
    if (!choice || !onToday || !outfit) return;
    if (worn || (await choice.choose(outfit))) leave(() => onToday(outfit));
    else studio.say(t.storage.saveFailed);
  }
  return (
    <View style={{ gap: 9 }}>
      {!!message && (
        <Text
          accessibilityLiveRegion="polite"
          style={{ color: p.muted, textAlign: 'center', fontSize: 13 }}
        >
          {message}
        </Text>
      )}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Tool
          icon="hanger"
          label={c.continueLook}
          onPress={() => studio.tab(true)}
        />
        {actions.onCompare && (
          <Tool icon="compare" label={c.compare} onPress={actions.onCompare} />
        )}
      </View>
      {outfit && choice && onToday && (
        <View>
          <Primary
            disabled={choice.busy}
            label={worn ? c.recorded : c.wearNow}
            onPress={() => void decide()}
          />
        </View>
      )}
    </View>
  );
}

function Tool({
  label,
  onPress,
  icon,
}: {
  icon: 'hanger' | 'compare';
  label: string;
  onPress: () => void;
}) {
  const { palette: p } = useUI();
  return (
    <Pressable
      accessibilityRole="button"
      style={{
        backgroundColor: p.art,
        flex: 1,
        minHeight: 46,
        borderRadius: 17,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 6,
        flexDirection: 'row',
        gap: 6,
      }}
      onPress={onPress}
    >
      <WardrobeIcon name={icon} color={p.ink} />
      <Text
        style={{
          flexShrink: 1,
          fontSize: 14,
          textAlign: 'center',
          fontWeight: '600',
          color: p.ink,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
