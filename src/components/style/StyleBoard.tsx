import React from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import type { StyleId } from '../../domain';
import type { LocalData } from '../../storage/local';
import { useCopy } from '../../i18n';
import { OutfitCollage } from '../OutfitCollage';
import { Dots } from '../Dots';
import { WardrobeIcon } from '../WardrobeIcon';
import { Companion } from './CompanionPicker';
import { useUI } from '../ui';

export type Panel =
  | 'saved'
  | 'styles'
  | 'goal'
  | 'companion'
  | 'routine'
  | 'colors'
  | 'stylist'
  | 'settings';

export function StyleBoard({
  data,
  stylist,
  open,
}: {
  data: LocalData;
  stylist: boolean;
  open: (panel: Panel) => void;
}) {
  const { palette: p } = useUI();
  const { width, height } = useWindowDimensions();
  const short = height < 700;
  const t = useCopy();
  const c = t.styleBoard;
  const look = data.appearance.companionLook ?? 'classic';
  const preview = data.savedOutfits[0];
  const size = Math.min(short ? 76 : 124, Math.floor(width * 0.31));
  const list = {
    backgroundColor: p.white,
    borderRadius: 22,
    paddingHorizontal: 18,
  };
  const labels = (ids: StyleId[]) =>
    ids.map((id) => t.styles[id].label).join(' · ') || c.choose;
  return (
    <View style={{ gap: short ? 10 : 17, marginTop: short ? 0 : 12 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          t.saved.title + ', ' + c.outfits(data.savedOutfits.length)
        }
        onPress={() => open('saved')}
        style={({ pressed }) => ({
          backgroundColor: p.white,
          opacity: pressed ? 0.75 : 1,
          borderRadius: 22,
          flexDirection: 'row',
          gap: 14,
          paddingVertical: short ? 9 : 19,
          paddingHorizontal: 15,
          alignItems: 'center',
        })}
      >
        <View
          style={{
            backgroundColor: p.art,
            width: size,
            height: size * 0.92,
            borderRadius: 16,
            overflow: 'hidden',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Dots />
          {preview ? (
            <OutfitCollage outfit={preview} width={size} height={size * 0.92} />
          ) : (
            <WardrobeIcon name="heart" size={34} color={p.rust} />
          )}
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <Text
            style={{
              fontSize: width < 370 ? 18 : 22,
              color: p.ink,
              fontWeight: '600',
              letterSpacing: -0.65,
            }}
          >
            {t.saved.title}
          </Text>
          <Text style={{ color: p.muted, fontSize: 14 }}>
            {c.outfits(data.savedOutfits.length)}
          </Text>
        </View>
        <WardrobeIcon name="next" size={16} color={p.muted} />
      </Pressable>
      <View style={list}>
        <Row
          title={c.current}
          detail={labels(data.profile.styleIds)}
          onPress={() => open('styles')}
        />
        <Row
          divided
          title={c.goal}
          detail={labels(data.styleGoal?.targetStyleIds ?? [])}
          onPress={() => open('goal')}
        />
        <Row
          divided
          title={t.companion.title}
          detail={t.companion.looks[look]}
          onPress={() => open('companion')}
        >
          <Companion look={look} size={short ? 32 : 44} />
        </Row>
      </View>
      <View style={list}>
        <Row
          title={c.week}
          detail={c.routine}
          onPress={() => open('routine')}
        />
        <Row divided title={c.colors} onPress={() => open('colors')} />
        {stylist && (
          <Row
            divided
            title={c.stylist}
            detail={data.styleGoal?.look || c.request}
            onPress={() => open('stylist')}
          />
        )}
      </View>
    </View>
  );
}

function Row({
  title,
  detail,
  children,
  divided,
  onPress,
}: {
  title: string;
  detail?: string;
  children?: React.ReactNode;
  divided?: boolean;
  onPress: () => void;
}) {
  const { palette: p } = useUI();
  const short = useWindowDimensions().height < 700;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      accessibilityLabel={[title, detail].filter(Boolean).join(', ')}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: short ? 48 : 66,
        gap: 10,
        paddingVertical: short ? 6 : 12,
        borderTopWidth: divided ? 1 : 0,
        borderColor: p.wash,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      {children}
      <Text style={{ flex: 1, color: p.ink, fontSize: 16 }}>{title}</Text>
      {!!detail && (
        <Text
          numberOfLines={3}
          style={{
            maxWidth: '46%',
            textAlign: 'right',
            fontSize: 14,
            color: p.muted,
          }}
        >
          {detail}
        </Text>
      )}
      <WardrobeIcon name="next" size={16} color={p.muted} />
    </Pressable>
  );
}
