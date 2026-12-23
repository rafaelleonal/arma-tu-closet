import React, { useState } from 'react';
import { Image, Text, View } from 'react-native';
import type { WardrobeItem } from '../../domain';
import { useCopy } from '../../i18n';
import { Preview } from '../try-on/Preview';
import { GlassLabel, Pages } from '../try-on/SceneControls';
import type { TryOnSession } from '../try-on/session';
import { GarmentArt } from '../try-on/Tile';
import { useSwipe } from '../try-on/useSwipe';
import { useUI } from '../ui';
import {
  Frame,
  MainAction,
  Says,
  Scene,
  Tool,
  type SceneAction,
} from './Scene';
import { useShopCopy } from './useShopCopy';
import { useViewsCopy } from './useViewsCopy';
import { WornCompare } from './WornCompare';
import type { WornView } from './useWorn';

export type WornText = { name: string; why?: string };
const MOODS = ['happy', 'wink', 'look'] as const;

export function WornViews({
  session,
  views,
  texts,
  first,
  notice,
  error,
  saving,
  actions,
  onMore,
  onSave,
  onClose,
}: {
  session: TryOnSession;
  views: WornView[];
  texts: WornText[];
  /** Where it opens: the first picture of the last round. */
  first: number;
  notice?: string;
  error?: string;
  saving: boolean;
  actions: SceneAction[];
  onMore?: () => void;
  onSave: (view: WornView) => void;
  onClose: () => void;
}) {
  const t = useCopy();
  const c = useViewsCopy().look;
  const shop = useShopCopy();
  const { palette: p } = useUI();
  const [shown, setShown] = useState(first);
  const [comparing, setComparing] = useState(false);
  const index = Math.min(shown, views.length - 1);
  const view = views[index];
  const text = texts[index];
  const move = (step: number) =>
    setShown((index + step + views.length) % views.length);
  const { pan } = useSwipe(move, true);
  const status = error ?? notice;
  if (comparing)
    return (
      <WornCompare
        session={session}
        views={views}
        names={texts.map(({ name }) => name)}
        first={index}
        onPick={(picked) => {
          setShown(picked);
          setComparing(false);
        }}
        onBack={() => setComparing(false)}
      />
    );
  return (
    <Scene
      title={t.purchase.title}
      onBack={onClose}
      actions={actions}
      picture={
        <Frame handlers={pan.panHandlers}>
          <Preview session={session} look={view.look} />
          <GlassLabel text={t.tryOn.approximate} />
          <Pages index={index} count={views.length} move={move} />
        </Frame>
      }
    >
      <Says
        live
        size={100}
        mood={MOODS[index % MOODS.length]}
        say={text.name}
        hint={text.why}
      >
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 8,
            marginTop: 6,
          }}
        >
          <Pieces owned={view.owned} personUri={session.personUri} />
        </View>
      </Says>
      {!!status && (
        <Text
          accessibilityRole="alert"
          style={{
            fontSize: 14,
            lineHeight: 19,
            color: p.ink,
            textAlign: 'center',
          }}
        >
          {status}
        </Text>
      )}
      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {onMore && <Tool icon="hanger" label={c.more} onPress={onMore} />}
          {views.length > 1 && (
            <Tool
              icon="compare"
              label={c.compare}
              onPress={() => setComparing(true)}
            />
          )}
        </View>
        <MainAction
          label={saving ? shop.saving : c.save}
          disabled={saving}
          onPress={() => onSave(view)}
        />
      </View>
    </Scene>
  );
}

const TILE = { width: 46, height: 46, borderRadius: 13 } as const;

/** What of theirs is in the picture: the clothes used, or the photo when nothing else changed. */
function Pieces({
  owned,
  personUri,
}: {
  owned: WardrobeItem[];
  personUri?: string;
}) {
  const t = useCopy();
  const c = useViewsCopy().look;
  if (!owned.length)
    return (
      <Image
        source={{ uri: personUri }}
        accessible
        accessibilityLabel={t.tryOn.personLabel}
        resizeMode="cover"
        style={TILE}
      />
    );
  return owned.map(({ id, name, photoUri, cutoutUri }) => (
    <View
      key={id}
      accessible
      accessibilityRole="image"
      accessibilityLabel={c.yours(name)}
    >
      <GarmentArt
        garment={{ key: id, photoUri: photoUri ?? '', cutoutUri }}
        style={{ ...TILE, flex: undefined }}
      />
    </View>
  ));
}
