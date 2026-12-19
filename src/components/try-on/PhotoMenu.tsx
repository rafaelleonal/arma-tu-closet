import { HairLink } from '../hair/Entry';
import React from 'react';
import { View, Text, Pressable, ScrollView, Image } from 'react-native';
import type { StudioProps, Studio } from './PickStage';
import { useCopy } from '../../i18n';
import { useUI } from '../ui';
import { Link, Primary } from './StudioControls';
import { Preview } from './Preview';

export function PhotoMenu({
  flow,
  studio,
  album,
  dismiss,
  onAlbum,
  onMore,
}: {
  flow: StudioProps;
  studio: Studio;
  album: boolean;
  dismiss: () => void;
  onAlbum: () => void;
  onMore: () => void;
}) {
  const t = useCopy(),
    c = t.tryOn;
  const { palette: p } = useUI();
  const { current } = studio;
  return (
    <ScrollView contentContainerStyle={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {!album && flow.session.originalUri && (
          <Image
            source={{ uri: flow.session.originalUri }}
            resizeMode="contain"
            style={{
              width: 52,
              height: 78,
              borderRadius: 12,
              backgroundColor: p.art,
            }}
          />
        )}
        <Text
          accessibilityRole="header"
          style={{ fontSize: 22, fontWeight: '600', flex: 1, color: p.ink }}
        >
          {album ? c.photoAlbum : c.myPhoto}
        </Text>
        <Link label={t.common.close} icon="×" onPress={dismiss} />
      </View>
      {album ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {studio.results.map((look, i) => (
            <Pressable
              key={look.key}
              accessibilityRole="button"
              accessibilityLabel={
                c.position(i + 1, studio.results.length) + ', ' + look.name
              }
              accessibilityState={{ selected: look === current }}
              onPress={() => {
                studio.show(look);
                dismiss();
              }}
              style={{
                width: '30%',
                aspectRatio: 0.62,
                backgroundColor: p.art,
                borderColor: look === current ? p.ink : p.line,
                borderWidth: 2,
                borderRadius: 15,
                overflow: 'hidden',
              }}
            >
              <Preview thumbnail session={flow.session} look={look} />
            </Pressable>
          ))}
        </View>
      ) : (
        <>
          <View>
            <Primary
              label={c.changeMyPhoto}
              onPress={() => {
                dismiss();
                flow.onRetake(current ? [current] : studio.looks);
              }}
            />
          </View>
          <Link label={c.photoAlbum} onPress={onAlbum} />
          <HairLink
            activeKey={current?.key}
            insets={flow.insets}
            session={flow.session}
          />
          <Link label={c.more} onPress={onMore} />
        </>
      )}
    </ScrollView>
  );
}
