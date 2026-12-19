import React, { useState } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useCopy } from '../../i18n';
import { useArrival } from '../onboarding/motion';
import { useUI } from '../ui';
import { GarmentArt } from './Tile';
import {
  SLOTS,
  coversBottom,
  garmentsFor,
  type Slot,
  type LookDraft,
} from './looks';
import type { TryOnGarment, TryOnSession } from './session';

export function Arrow({
  direction,
  label,
  move,
}: {
  direction: number;
  label: string;
  move: () => void;
}) {
  const { palette: p } = useUI();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={move}
      style={s.hit}
    >
      <Svg width={22} height={22} viewBox="0 0 20 20">
        <Path
          d={direction > 0 ? 'M7 4l6 6-6 6' : 'M13 4l-6 6 6 6'}
          stroke={p.ink}
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Svg>
    </Pressable>
  );
}

export function StudioRows({
  session,
  draft,
  onChoose,
  onOpen,
}: {
  session: TryOnSession;
  draft: LookDraft;
  onChoose: (g: TryOnGarment) => void;
  onOpen: (slot: Slot) => void;
}) {
  const c = useCopy().tryOn;
  const { palette: p } = useUI();
  const [active, set] = useState<Slot>(() => (draft.layer ? 'layer' : 'top'));
  const covered = coversBottom(draft, session.garments);
  const slot = covered && active === 'bottom' ? 'top' : active;
  const parts = SLOTS.filter((k) => k !== 'bottom' || !covered);
  const options = garmentsFor(session.garments, slot);
  return (
    <View>
      <View style={s.tabs}>
        {parts.map((k) => (
          <Pressable
            key={k}
            accessibilityRole="tab"
            accessibilityState={{ selected: k === slot }}
            onPress={() => set(k)}
            style={[
              s.tab,
              { backgroundColor: k === slot ? p.art : 'transparent' },
            ]}
          >
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={{
                fontSize: 13,
                color: slot === k ? p.ink : p.muted,
                fontWeight: slot === k ? '700' : '500',
              }}
            >
              {c.slots[k]}
            </Text>
            {draft[k] && (
              <View
                style={{
                  height: 3,
                  width: 15,
                  borderRadius: 3,
                  backgroundColor: p.rust,
                  marginTop: 3,
                }}
              />
            )}
          </Pressable>
        ))}
      </View>
      <View style={{ marginVertical: 6 }}>
        <View
          style={{
            position: 'absolute',
            left: 10,
            right: 10,
            top: slot === 'shoes' ? 78 : 7,
            height: 1,
            backgroundColor: p.line,
          }}
        />
        <ScrollView
          key={slot}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'center',
            gap: 6,
          }}
        >
          {options.map((g, i) => (
            <RackPiece
              key={g.key}
              g={g}
              index={i}
              chosen={draft[slot] === g.key}
              choose={() => onChoose(g)}
            />
          ))}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={c.chooseSlot(c.slots[slot])}
            onPress={() => onOpen(slot)}
            style={[s.hit, { width: 62 }]}
          >
            <Text style={{ fontSize: 26, color: p.ink }}>＋</Text>
            <Text style={{ fontSize: 12, color: p.muted }}>
              {c.slots[slot]}
            </Text>
          </Pressable>
        </ScrollView>
      </View>
    </View>
  );
}

function RackPiece({
  g,
  index,
  chosen,
  choose,
}: {
  g: TryOnGarment;
  index: number;
  chosen: boolean;
  choose: () => void;
}) {
  const { palette: p } = useUI();
  const cue = useArrival(g.key, 395, Math.min(index, 4) * 58);
  return (
    <Animated.View
      style={{
        opacity: cue,
        transform: [
          {
            translateY: cue.interpolate({
              inputRange: [0, 0.75, 1],
              outputRange: [-13, 2, 0],
            }),
          },
          {
            rotate: cue.interpolate({
              inputRange: [0, 0.76, 1],
              outputRange: ['-6deg', '2deg', '0deg'],
            }),
          },
        ],
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: chosen }}
        accessibilityLabel={g.name}
        onPress={choose}
        style={{
          width: 102,
          alignItems: 'center',
          borderBottomWidth: 2,
          borderColor: chosen ? p.ink : 'transparent',
          paddingBottom: 5,
        }}
      >
        {g.category !== 'shoes' ? (
          <Svg width={32} height={19} viewBox="0 0 32 19">
            <Path
              stroke={p.muted}
              strokeWidth={1.25}
              fill="none"
              d="M12 7a4 4 0 1 1 5 4v1l13 6H2l15-6"
            />
          </Svg>
        ) : (
          <View style={{ height: 19 }} />
        )}
        <View style={{ width: 72, height: 62 }}>
          <GarmentArt
            garment={g}
            style={{
              overflow: 'hidden',
              borderRadius: 12,
              backgroundColor: p.paper,
            }}
          />
        </View>
        <Text
          numberOfLines={1}
          style={{
            fontSize: 12,
            fontWeight: chosen ? '700' : '400',
            color: p.ink,
            marginTop: 4,
          }}
        >
          {g.name}
        </Text>
        {chosen && (
          <Text
            style={{
              position: 'absolute',
              top: 59,
              right: 0,
              borderRadius: 11,
              width: 22,
              height: 22,
              textAlign: 'center',
              lineHeight: 22,
              overflow: 'hidden',
              backgroundColor: p.ink,
              color: p.onInk,
            }}
          >
            ✓
          </Text>
        )}
      </Pressable>
    </Animated.View>
  );
}
const s = StyleSheet.create({
  hit: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabs: { flexDirection: 'row', gap: 4 },
  tab: {
    flex: 1,
    minHeight: 44,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
