import React from 'react';
import { View } from 'react-native';
import { Tenue } from '../../src/components/Tenue';
import {
  Action,
  Back,
  Garment,
  Icon,
  Label,
  Portrait,
  Tap,
  center,
  row,
  useReview,
} from './ReviewUI';

export function Closet({ decision, onProduct, onOutfit, undo }) {
  const { p, w, c, t, short, height } = useReview();
  const tileW = Math.floor((w - 14) / 2);
  const tileH = Math.min(tileW * 2, Math.max(185, height - 350));
  const passed = decision === 'passed',
    saved = decision === 'kept';
  return (
    <View style={{ gap: short ? 16 : 28 }}>
      <View style={{ ...row, gap: 6, minHeight: 50 }}>
        <Tenue mood="look" size={36} />
        <Label heading bold size={29} style={{ flex: 1, color: p.rust }}>
          {c.closet}
        </Label>
        <Label muted size={14}>
          {c.example}
        </Label>
      </View>
      <View style={{ gap: 12 }}>
        <Label bold size={19}>
          {saved ? c.savedHeading : c.interest}
        </Label>
        {passed ? (
          <View
            style={{
              ...row,
              gap: 14,
              justifyContent: 'space-between',
              minHeight: 74,
            }}
          >
            <Label accessibilityLiveRegion="polite">{c.dropped}</Label>
            <Tap onPress={undo} style={center}>
              <Label bold style={{ color: p.rust }}>
                {c.undo}
              </Label>
            </Tap>
          </View>
        ) : (
          <Tap
            onPress={onProduct}
            label={t.listing.title + ' · ' + c.listing + ' · ' + c.price}
            style={{
              ...row,
              gap: 14,
              backgroundColor: p.white,
              borderRadius: 24,
              padding: 14,
            }}
          >
            <Garment size={short ? 88 : 120} rotate={-5} />
            <View style={{ width: 0, flexGrow: 1, gap: 3 }}>
              <Label muted size={13}>
                {saved ? c.saved : c.listing}
              </Label>
              <Label bold size={17}>
                {t.listing.title}
              </Label>
              <Label size={15}>{c.price}</Label>
            </View>
            <Icon name="next" size={18} />
          </Tap>
        )}
      </View>
      <View style={{ gap: 12 }}>
        <Label bold size={19}>
          {c.wardrobe}
        </Label>
        <View style={{ ...row, gap: 14 }}>
          {c.shortNames.map((name, index) => (
            <Tap
              key={name}
              onPress={() => onOutfit(index)}
              label={c.mirror + ' · ' + name}
              style={{ width: tileW, gap: 9, alignSelf: 'flex-start' }}
            >
              <View
                style={{
                  ...center,
                  backgroundColor: p.art,
                  height: tileH,
                  borderRadius: 24,
                  overflow: 'hidden',
                }}
              >
                <Portrait
                  index={index}
                  height={tileH}
                  wide={tileW}
                  round={21}
                />
              </View>
              <View style={{ ...row, gap: 6, justifyContent: 'center' }}>
                <Icon name="mirror" size={16} muted />
                <Label size={14} bold>
                  {name}
                </Label>
              </View>
            </Tap>
          ))}
        </View>
      </View>
    </View>
  );
}

export function Product({ back, tryOn, measures, decision, decide }) {
  const { p, t, c, w, short, height } = useReview();
  const h = Math.max(
    154,
    Math.min(height - (short ? 386 : 433), w * 1.12, 419),
  );
  const saved = decision === 'kept';
  return (
    <View style={{ gap: short ? 10 : 17 }}>
      <Back
        title={c.listing}
        go={back}
        right={
          <Label muted size={13}>
            {c.sampleItem}
          </Label>
        }
      />
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={t.listing.photo}
        style={{ height: h, ...center }}
      >
        <Garment size={h * 0.95} rotate={-4} />
      </View>
      <View style={{ gap: 5 }}>
        <Label size={w < 320 ? 24 : 27} bold>
          {t.listing.title}
        </Label>
        <View style={{ ...row, gap: 11, flexWrap: 'wrap' }}>
          <Label bold size={19} style={{ color: p.rust }}>
            {c.price}
          </Label>
          <Label muted size={14}>
            {c.shipping}
          </Label>
        </View>
      </View>
      <View style={{ gap: 1 }}>
        <Tap
          onPress={measures}
          label={c.sizing}
          style={{
            ...row,
            gap: 6,
            minHeight: 51,
            borderTopWidth: 1,
            borderColor: p.line,
          }}
        >
          <Label bold size={16} style={{ flex: 1 }}>
            {c.fit}
          </Label>
          <Label size={15} style={{ color: p.rust }}>
            {c.sizing}
          </Label>
          <Icon name="next" size={16} />
        </Tap>
        <Label muted size={14}>
          {t.listing.condition}
        </Label>
      </View>
      <View style={{ gap: 3, marginTop: short ? 2 : 7 }}>
        <Action title={c.try} icon="mirror" onPress={tryOn} />
        <Action
          quiet
          title={saved ? c.remove : c.keep}
          icon={saved ? 'check' : 'heart'}
          onPress={() => decide(saved ? 'open' : 'kept')}
        />
      </View>
    </View>
  );
}

function GarmentRail({ index, coat, product }) {
  const { c, w, p, short, t } = useReview();
  const scale = Math.min(w / 350, 1.07, short ? 0.82 : 1);
  const size = Math.round(102 * scale);
  return (
    <View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        gap: short ? 8 : 14,
        width: Math.max(85, Math.floor(w * 0.304)),
      }}
    >
      <Tap
        onPress={product}
        label={t.listing.title + ' · ' + c.price}
        style={{ ...center, gap: 6 }}
      >
        <Label size={13} bold style={{ color: p.rust }}>
          {c.onSale}
        </Label>
        <View style={{ opacity: coat ? 1 : 0.65 }}>
          <Garment size={size} rotate={-6} />
        </View>
        <View style={{ ...row, gap: 1 }}>
          <Label size={14} bold>
            {c.priceShort}
          </Label>
          <Icon name="next" size={14} />
        </View>
      </Tap>
      <View style={{ height: 1, width: 50, backgroundColor: p.line }} />
      <View style={{ ...center, gap: 9 }}>
        <Label size={13} muted>
          {c.own}
        </Label>
        <Garment
          id={index ? 'tee-white' : 'dress-white'}
          size={Math.round((index ? 66 : 131) * scale)}
          rotate={index ? 6 : -5}
        />
        <Garment
          id={index ? 'jeans-blue' : 'shoes-red'}
          size={Math.round((index ? 85 : 62) * scale)}
          rotate={index ? -6 : 10}
        />
        {index === 1 && (
          <Garment id="shoes-red" size={Math.round(43 * scale)} rotate={10} />
        )}
      </View>
    </View>
  );
}

function Toggle({ coat, change }) {
  const { p, c, w } = useReview();
  return (
    <View
      style={{ ...row, backgroundColor: p.wash, padding: 5, borderRadius: 29 }}
    >
      {[c.without, c.with].map((title, i) => (
        <Tap
          key={title}
          label={title}
          selected={coat === !!i}
          onPress={() => change(!!i)}
          style={{
            ...center,
            flex: 1,
            backgroundColor: coat === !!i ? p.rust : 'transparent',
            borderRadius: 24,
            paddingHorizontal: 5,
          }}
        >
          <Label
            size={w < 305 ? 14 : 15}
            bold={coat === !!i}
            style={{
              color: coat === !!i ? p.onInk : p.ink,
              textAlign: 'center',
            }}
          >
            {title}
          </Label>
        </Tap>
      ))}
    </View>
  );
}
export function Mirror({
  index,
  coat,
  setCoat,
  switchOutfit,
  back,
  product,
  closetOnly,
  decide,
  decision,
}) {
  const { p, c, w, t, height, short } = useReview();
  const h = Math.min(
    Math.floor((closetOnly ? w : w * 0.625) * 2),
    Math.max(306, height - (short ? 245 : 286)),
    closetOnly ? 559 : 535,
  );
  const arrow = (prev) => (
    <Tap
      label={prev ? t.purchase.previous : t.purchase.next}
      onPress={switchOutfit}
      style={{ width: 44, ...center }}
    >
      <Icon name={prev ? 'back' : 'next'} />
    </Tap>
  );
  return (
    <View style={{ gap: short ? 6 : 12 }}>
      <Back
        title={c.mirror}
        go={back}
        right={
          <Label size={13} muted>
            {c.synthetic}
          </Label>
        }
      />
      <View
        style={{
          ...row,
          justifyContent: closetOnly ? 'center' : 'space-around',
          gap: short ? 5 : 9,
        }}
      >
        <Portrait
          index={index}
          coat={!closetOnly && coat}
          height={h}
          round={Math.min(33, h * 0.09)}
        />
        {!closetOnly && <GarmentRail {...{ index, coat, product }} />}
      </View>
      <View style={{ ...row, justifyContent: 'space-between' }}>
        {arrow(true)}
        <Label
          size={16}
          bold
          accessibilityLiveRegion="polite"
          style={{ textAlign: 'center', color: p.rust }}
        >
          {c.outfitNames[index]}
        </Label>
        {arrow(false)}
      </View>
      {closetOnly ? (
        <Action
          icon="hanger"
          title={decision === 'passed' ? c.photoReturn : c.tryOn}
          onPress={decision === 'passed' ? back : product}
        />
      ) : (
        <>
          <Toggle coat={coat} change={setCoat} />
          <View style={{ ...row, justifyContent: 'space-around', gap: 8 }}>
            <Tap
              onPress={() => decide(decision === 'kept' ? 'open' : 'kept')}
              style={{ ...row, ...center, gap: 6, flexShrink: 1 }}
            >
              <Icon name={decision === 'kept' ? 'check' : 'heart'} size={18} />
              <Label size={short ? 14 : 15} bold style={{ color: p.rust }}>
                {decision === 'kept' ? c.remove : c.keep}
              </Label>
            </Tap>
            <Tap
              onPress={() => decide('passed')}
              style={{ ...center, flexShrink: 1 }}
            >
              <Label size={short ? 14 : 15} muted>
                {c.discard}
              </Label>
            </Tap>
          </View>
        </>
      )}
    </View>
  );
}
