import React, { useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { formatPrice } from '../../domain/purchasePrice';
import { useCopy, type Copy } from '../../i18n';
import type { Idea } from '../../storage/purchaseIdeas';
import { STICKER_PAPER } from '../Sticker';
import { useUI } from '../ui';
import { useViewsCopy } from './useViewsCopy';
import { CandidateArt } from './OutfitView';

const WIDTH = 104;

/** Everything saved for later, newest first, by its own picture. */
export function IdeaStrip({
  title,
  ideas,
  onOpen,
}: {
  title: string;
  ideas: Idea[];
  onOpen: (idea: Idea) => void;
}) {
  const { palette: p } = useUI();
  if (!ideas.length) return null;
  return (
    <View style={{ gap: 10, marginBottom: 18 }} testID="purchase-ideas">
      <Text
        accessibilityRole="header"
        style={{ color: p.ink, fontSize: 16, fontWeight: '600' }}
      >
        {title}{' '}
        <Text style={{ color: p.muted, fontWeight: '500' }}>
          {ideas.length}
        </Text>
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 10 }}
      >
        {ideas.map((idea) => (
          <IdeaCard key={idea.id} idea={idea} onPress={() => onOpen(idea)} />
        ))}
      </ScrollView>
    </View>
  );
}

export function ideaName(t: Copy, idea: Idea) {
  return idea.listing
    ? t.listing.shortTitle
    : (idea.name ?? t.categories[idea.candidate.category]);
}

function IdeaCard({ idea, onPress }: { idea: Idea; onPress: () => void }) {
  const { palette: p } = useUI();
  const t = useCopy();
  const [broken, setBroken] = useState(false);
  const view = idea.views?.[0]?.uri;
  const picture = broken ? undefined : (view ?? idea.art ?? idea.uri);
  const contained = !view && !!idea.art;
  const name = ideaName(t, idea);
  const c = useViewsCopy().cover;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={c.open(name)}
      onPress={onPress}
      style={({ pressed }) => ({
        width: WIDTH,
        gap: 6,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <View
        style={{
          width: WIDTH,
          height: 122,
          borderRadius: 18,
          overflow: 'hidden',
          alignItems: 'center',
          justifyContent: 'center',
          // The cut-out keeps its own light card, so a black piece shows on Medianoche too.
          backgroundColor: STICKER_PAPER,
        }}
      >
        {picture ? (
          <Image
            accessible={false}
            source={{ uri: picture }}
            onError={() => setBroken(true)}
            resizeMode={contained ? 'contain' : 'cover'}
            style={
              contained
                ? { width: WIDTH - 16, height: 106 }
                : { width: '100%', height: '100%' }
            }
          />
        ) : (
          <CandidateArt
            candidate={idea.candidate}
            listing={idea.listing}
            maxWidth={WIDTH - 28}
            maxHeight={92}
            rotate={0}
          />
        )}
      </View>
      <Text
        numberOfLines={3}
        style={{ color: p.ink, fontSize: 13, lineHeight: 17 }}
      >
        {name}
        {idea.price && (
          <Text style={{ color: p.muted }}>
            {'\n' + formatPrice(idea.price)}
          </Text>
        )}
      </Text>
    </Pressable>
  );
}
