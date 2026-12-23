import React, { useState } from 'react';
import { Text, TextInput, View, useWindowDimensions } from 'react-native';
import { sampleJacket } from './OutfitView';
import { Sticker } from '../Sticker';
import { Dots } from '../Dots';
import { useCopy } from '../../i18n';
import { Button, useUI } from '../ui';
import {
  compareJacketMeasurement,
  EXAMPLE_JACKET,
} from '../../domain/compareJacket';

/** Measurement fields exist only while the voluntary comparison is open. */
export function ListingPreview() {
  const { palette: p } = useUI();
  const copy = useCopy();
  const t = copy.marketReview;
  const [panel, setPanel] = useState<'listing' | 'measurements' | 'compare'>(
    'listing',
  );
  const body = { color: p.muted, fontSize: 14, lineHeight: 20 };
  const heading = {
    color: p.ink,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
  } as const;
  return (
    <View style={{ gap: 16 }}>
      {panel === 'listing' ? (
        <>
          <FullListing />
          <Button
            secondary
            label={`${t.fit} · ${t.sizing}`}
            onPress={() => setPanel('measurements')}
          />
        </>
      ) : (
        <>
          <Text accessibilityRole="header" style={heading}>
            {panel === 'compare' ? t.yourJacket : t.measure}
          </Text>
          {panel === 'measurements' ? (
            <>
              <Text style={heading}>{t.label}</Text>
              <Text style={body}>
                {t.across} · {EXAMPLE_JACKET.widthCm} cm{'\n'}
                {t.length} · {EXAMPLE_JACKET.lengthCm} cm
              </Text>
              <Text style={body}>{t.flat}</Text>
              <Button
                secondary
                label={t.compare}
                onPress={() => setPanel('compare')}
              />
            </>
          ) : (
            <>
              <Text style={body}>{t.guidance}</Text>
              <Measurement
                label={t.chest}
                axis="width"
                target={EXAMPLE_JACKET.widthCm}
              />
              <Measurement
                label={t.shoulder}
                axis="length"
                target={EXAMPLE_JACKET.lengthCm}
              />
              <Text style={body}>
                {t.approximation}
                {'\n'}
                {t.privacy}
              </Text>
            </>
          )}
          <Button
            secondary
            label={t.done}
            onPress={() =>
              setPanel(panel === 'compare' ? 'measurements' : 'listing')
            }
          />
        </>
      )}
    </View>
  );
}

function Measurement({
  label,
  axis,
  target,
}: {
  label: string;
  axis: 'width' | 'length';
  target: number;
}) {
  const [value, setValue] = useState('');
  const { palette: p } = useUI();
  const copy = useCopy();
  const t = copy.marketReview;
  const comparison = compareJacketMeasurement(value, target);
  const index = axis === 'width' ? 0 : 1;
  const result =
    comparison.status !== 'valid'
      ? copy.listing.invalid
      : comparison.differenceCm === 0
        ? t.same[index]
        : `${Math.abs(comparison.differenceCm)} cm ${comparison.differenceCm > 0 ? t.more[index] : t.less[index]}`;
  return (
    <View style={{ gap: 7 }}>
      <Text style={{ color: p.ink, fontSize: 14, lineHeight: 20 }}>
        {label}
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <TextInput
          accessibilityLabel={`${label} (cm)`}
          accessibilityHint={
            comparison.status === 'invalid' ? copy.listing.invalid : undefined
          }
          value={value}
          onChangeText={setValue}
          keyboardType="decimal-pad"
          maxLength={7}
          placeholder="—"
          placeholderTextColor={p.muted}
          style={{
            flex: 1,
            color: p.ink,
            borderColor: p.line,
            borderWidth: 1,
            borderRadius: 12,
            minHeight: 48,
            paddingHorizontal: 12,
            fontSize: 17,
          }}
        />
        <Text style={{ color: p.ink }}>cm</Text>
      </View>
      <Text style={{ color: p.muted, fontSize: 14, lineHeight: 20 }}>
        {t.onSale} · {target} cm
      </Text>
      {value.trim() ? (
        <Text
          accessibilityLiveRegion="polite"
          style={{ color: p.ink, fontSize: 15, lineHeight: 21 }}
        >
          {result}
        </Text>
      ) : null}
    </View>
  );
}

function FullListing() {
  const { palette: p } = useUI();
  const copy = useCopy();
  const t = copy.marketReview;
  const { height } = useWindowDimensions();
  return (
    <>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={copy.listing.photo}
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          height: height < 700 ? 148 : 180,
        }}
      >
        <Dots />
        <Sticker
          item={sampleJacket}
          maxWidth={180}
          maxHeight={height < 700 ? 140 : 172}
        />
      </View>
      <Text
        accessibilityRole="header"
        style={{
          color: p.ink,
          fontSize: 18,
          lineHeight: 24,
          fontWeight: '600',
        }}
      >
        {copy.listing.title}
      </Text>
      <Text style={{ color: p.muted, fontSize: 14, lineHeight: 20 }}>
        {t.listing} · {t.sampleItem}
      </Text>
      <View style={{ gap: 4 }}>
        <Text
          style={{
            color: p.ink,
            fontSize: 18,
            lineHeight: 24,
            fontWeight: '600',
          }}
        >
          {t.price}
        </Text>
        <Text style={{ color: p.muted, fontSize: 14, lineHeight: 20 }}>
          {t.shipping}
        </Text>
      </View>
    </>
  );
}
