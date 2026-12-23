import React from 'react';
import {
  Image,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import type { WardrobeItem } from '../../domain';
import type { PurchaseCandidate } from '../../domain/purchase';
import { useCopy } from '../../i18n';
import { Sticker } from '../Sticker';
import { useUI } from '../ui';
import { CandidateArt } from './OutfitView';

// The interactive QA and development examples are never TestFlight try-ons.
const pairs =
  process.env.EXPO_PUBLIC_TENUE_SHOPPING_BETA === '1'
    ? []
    : [
        require('../../../assets/demo/market-dress-pair.png'),
        require('../../../assets/demo/market-jeans-pair.png'),
      ];

export function SampleMirror({
  portrait,
  uri,
  name,
  owned,
  candidate,
  onDetails,
  coat,
  setCoat,
}: {
  portrait: number;
  uri?: string;
  name?: string;
  owned: WardrobeItem[];
  candidate: PurchaseCandidate;
  coat: boolean;
  setCoat: (coat: boolean) => void;
  onDetails?: () => void;
}) {
  const { palette: p } = useUI();
  const t = useCopy();
  const c = t.marketReview;
  const { width, height } = useWindowDimensions();
  const w = Math.floor(
    Math.min(210, (width - 60) * 0.6, Math.max(150, height * 0.227)),
  );

  const label = { color: p.muted, fontSize: 13, lineHeight: 18 } as const;
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={
            c.alt[portrait] + ', ' + (coat ? c.with : c.without)
          }
          testID={'portrait-' + portrait + '-' + Number(coat)}
          style={{
            width: w,
            height: 2 * w,
            overflow: 'hidden',
            borderRadius: 24,
          }}
        >
          <Image
            accessible={false}
            source={pairs[portrait]}
            fadeDuration={0}
            resizeMode="contain"
            style={{
              width: 2 * w,
              height: 2 * w,
              position: 'absolute',
              top: 0,
              left: coat ? -w : 0,
            }}
          />
        </View>
        <View style={{ flex: 1, alignItems: 'center', gap: 9 }}>
          <Pressable
            accessibilityRole={onDetails ? 'button' : undefined}
            disabled={!onDetails}
            accessibilityLabel={onDetails ? t.purchase.details : undefined}
            onPress={onDetails}
            style={({ pressed }) => ({
              alignItems: 'center',
              gap: 4,
              opacity: pressed ? 0.65 : 1,
            })}
          >
            <Text style={label}>{c.onSale}</Text>
            <CandidateArt
              listing={!uri}
              uri={uri}
              candidate={candidate}
              maxWidth={Math.min(94, w * 0.57)}
              maxHeight={w * 0.47}
              rotate={-3}
            />
            <Text
              style={{
                fontSize: 15,
                color: onDetails ? p.rust : p.ink,
                fontWeight: '500',
                textAlign: 'center',
              }}
            >
              {onDetails ? c.priceShort + ' ›' : name}
            </Text>
          </Pressable>
          <View style={{ width: '70%', height: 1, backgroundColor: p.line }} />
          <Text style={label}>{c.own}</Text>
          {owned.map((item) => (
            <Sticker
              key={item.id}
              item={item}
              maxWidth={Math.min(75, w * 0.48)}
              maxHeight={Math.floor(w * 0.28)}
              rotate={0}
            />
          ))}
        </View>
      </View>
      <Text style={[label, { textAlign: 'center' }]}>{c.synthetic}</Text>
      <View
        style={{
          flexDirection: 'row',
          padding: 4,
          backgroundColor: p.wash,
          borderRadius: 24,
        }}
      >
        {[false, true].map((value) => (
          <Pressable
            key={String(value)}
            accessibilityRole="button"
            accessibilityState={{ selected: coat === value }}
            onPress={() => setCoat(value)}
            style={{
              minHeight: 44,
              justifyContent: 'center',
              alignItems: 'center',
              flex: 1,
              borderRadius: 22,
              backgroundColor: coat === value ? p.ink : 'transparent',
            }}
          >
            <Text
              style={{
                fontWeight: '500',
                fontSize: 15,
                textAlign: 'center',
                color: coat === value ? p.paper : p.ink,
              }}
            >
              {value ? c.with : c.without}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
