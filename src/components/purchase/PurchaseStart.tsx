import { useShopCopy } from './useShopCopy';
import { TagIcon } from '../fit-notes/FitPieces';
import React from 'react';
import { Image, Platform, Pressable, Text, View } from 'react-native';
import type { usePurchasePhoto } from '../../hooks/usePurchasePhoto';
import { useCopy } from '../../i18n';
import { useUI } from '../ui';
import { WardrobeIcon } from '../WardrobeIcon';

export function PurchaseStart({
  photo,
  showExamples,
  onHistory,
  onManual,
  onListing,
  replacing,
}: {
  showExamples: boolean;
  replacing?: boolean;
  onHistory?: () => void;
  photo: Pick<ReturnType<typeof usePurchasePhoto>, 'busy' | 'error'> & {
    pick: (source: 'camera' | 'library') => Promise<void>;
  };
  onManual: () => void;
  onListing: () => void;
  /** Retained for historical review callers; sale is a separate task. */
  onSale?: () => void;
}) {
  const t = useCopy();
  const c = t.purchase,
    shop = useShopCopy();
  const { palette: p } = useUI();
  const sources = replacing
    ? (['camera', 'library'] as const)
    : (['camera', 'library', 'manual'] as const);
  const row = { flexDirection: 'row', alignItems: 'center', gap: 14 } as const;
  const choice = {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '500',
    color: p.ink,
    flex: 1,
  } as const;
  return (
    <View style={{ gap: 20 }}>
      <View style={{ gap: 10 }}>
        <View
          style={{
            gap: 2,
          }}
        >
          {sources.map((source) => (
            <Pressable
              key={source}
              accessibilityRole="button"
              disabled={photo.busy}
              accessibilityState={{ disabled: photo.busy }}
              onPress={() =>
                source === 'manual' ? onManual() : void photo.pick(source)
              }
              style={({ pressed }) => [
                row,
                {
                  minHeight: 48,
                  paddingVertical: 10,
                  opacity: photo.busy || pressed ? 0.55 : 1,
                },
              ]}
            >
              <WardrobeIcon
                name={
                  source === 'camera'
                    ? 'camera'
                    : source === 'library'
                      ? 'photo'
                      : 'hanger'
                }
                size={22}
                color={p.ink}
              />
              <Text style={choice}>{c[source]}</Text>
              <WardrobeIcon name="next" color={p.muted} size={16} />
            </Pressable>
          ))}
        </View>
        <Text
          accessibilityRole={photo.error ? 'alert' : undefined}
          style={{
            fontSize: 14,
            lineHeight: 20,
            color: photo.error ? p.ink : p.muted,
          }}
        >
          {photo.error
            ? c[photo.error]
            : Platform.OS === 'web'
              ? c.local
              : shop.privacy}
        </Text>
      </View>
      {onHistory && (
        <Pressable
          accessibilityRole="button"
          onPress={onHistory}
          style={[
            row,
            {
              minHeight: 52,
              borderTopWidth: 1,
              borderColor: p.line,
              paddingTop: 6,
            },
          ]}
        >
          <TagIcon color={p.ink} />
          <Text style={choice}>{shop.sizes}</Text>
          <WardrobeIcon name="next" color={p.muted} size={16} />
        </Pressable>
      )}
      {showExamples && (
        <View style={{ gap: 8 }}>
          <Text
            style={{
              color: p.muted,
              fontSize: 14,
              lineHeight: 20,
              fontWeight: '500',
            }}
          >
            {c.exampleLabel}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={onListing}
            style={({ pressed }) => [
              row,
              { opacity: pressed ? 0.65 : 1, paddingVertical: 10 },
            ]}
          >
            <Image
              source={require('../../../assets/demo/chamarra-mezclilla.png')}
              style={{ width: 56, height: 64 }}
              resizeMode="contain"
              accessible={false}
            />
            <View style={{ flex: 1, gap: 4 }}>
              <Text
                style={{
                  color: p.ink,
                  fontWeight: '600',
                  fontSize: 16,
                  lineHeight: 22,
                }}
              >
                {t.listing.title}
              </Text>
              <Text style={{ color: p.muted, fontSize: 14, lineHeight: 20 }}>
                {t.listing.total}
              </Text>
            </View>
            <WardrobeIcon name="next" color={p.muted} size={16} />
          </Pressable>
        </View>
      )}
    </View>
  );
}
