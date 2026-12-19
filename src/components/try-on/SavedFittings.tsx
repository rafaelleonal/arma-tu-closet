import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useCopy } from '../../i18n';
import { useUI } from '../ui';
import { OutfitCollage } from '../OutfitCollage';
import { Preview } from './Preview';
import type { StudioProps } from './PickStage';
import type { useStudio } from './useStudio';
import { mirrorTitle } from './studio';
import { Link } from './StudioControls';

export function SavedFittings({
  flow,
  studio,
  onBack,
}: {
  flow: StudioProps;
  studio: ReturnType<typeof useStudio>;
  onBack: () => void;
}) {
  const t = useCopy();
  const { palette: p } = useUI();
  return (
    <>
      <Text
        style={{
          color: p.ink,
          fontWeight: '600',
          letterSpacing: -1,
          fontSize: 26,
          marginTop: 20,
        }}
      >
        {t.tryOn.shortlist}
      </Text>
      <Text style={{ fontSize: 14, color: p.muted, marginVertical: 10 }}>
        {t.tryOn.pickSaved}
      </Text>
      <ScrollView
        contentContainerStyle={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 10,
          paddingBottom: 16,
        }}
      >
        {flow.saved?.map((outfit) => {
          const look = studio.results.find(
            (g) =>
              g.parts?.length === outfit.items.length &&
              g.parts.every((part) =>
                outfit.items.some((i) => i.id === part.itemId),
              ),
          );
          const label = outfit.items.map((i) => i.name).join(' · ');
          return (
            <Pressable
              key={outfit.id}
              style={{ width: '48%' }}
              accessibilityRole="button"
              accessibilityLabel={t.saved.open(label)}
              onPress={() => flow.onSaved?.(outfit)}
            >
              <View
                style={{
                  backgroundColor: p.art,
                  aspectRatio: 0.5,
                  width: '100%',
                  borderTopLeftRadius: 90,
                  borderTopRightRadius: 90,
                  borderBottomLeftRadius: 18,
                  borderBottomRightRadius: 18,
                  overflow: 'hidden',
                  justifyContent: 'center',
                }}
              >
                {look ? (
                  <Preview thumbnail session={flow.session} look={look} />
                ) : (
                  <View style={{ alignSelf: 'center' }}>
                    <OutfitCollage outfit={outfit} width={118} height={150} />
                  </View>
                )}
              </View>
              <Text
                numberOfLines={2}
                style={{
                  color: p.ink,
                  fontSize: 14,
                  fontWeight: '600',
                  textAlign: 'center',
                  marginVertical: 9,
                }}
              >
                {look ? mirrorTitle(look, studio.results) : label} ›
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <Link label={t.common.back} onPress={onBack} />
    </>
  );
}
