import React from 'react';
import { Animated, View, ScrollView } from 'react-native';
import type { HairFlow } from '../../hooks/useHairFlow';
import { useCopy } from '../../i18n';
import { Chip } from '../ui';
import { useArrival } from '../onboarding/motion';
import { arch, Example } from './Art';
import { Action, Caption, Option, Row } from './Controls';
import { Portrait, Adjustments } from './Portrait';
import { QuietLink } from '../try-on/Mirror';

function Clothes({ flow }: { flow: HairFlow }) {
  const { hair: c } = useCopy();
  const { source, mirror, index, setIndex } = flow;
  if (source === 'own') return null;
  if (source === 'mirror')
    return mirror.length > 1 ? (
      <ScrollView
        horizontal
        style={{ flexGrow: 0 }}
        contentContainerStyle={{ gap: 6 }}
      >
        {mirror.map(({ name }, i) => (
          <Chip
            key={i}
            selected={index === i}
            label={name}
            onPress={() => setIndex(i)}
          />
        ))}
      </ScrollView>
    ) : null;
  return (
    <Row>
      {[c.blazer, c.tee].map((label, i) => (
        <Option
          key={label}
          label={label}
          selected={index === i}
          onPress={() => setIndex(i)}
          icon={
            <View
              style={{
                width: 34,
                height: 38,
                overflow: 'hidden',
                borderRadius: 9,
              }}
            >
              <Example
                cut={flow.cut}
                tee={i === 1}
                width={34}
                height={38}
                label={label}
              />
            </View>
          }
        />
      ))}
    </Row>
  );
}

export function Result({ flow, width }: { flow: HairFlow; width: number }) {
  const { hair: c, tryOn: t } = useCopy();
  const { uri, index, cut, library } = flow;
  const { compare, toggle, fit, changeFit: change } = flow;
  const compact = width < 320;
  const size = compare ? (width - 12) / 2 : width * (compact ? 0.56 : 0.86);
  const ratio = compare ? (compact ? 1.35 : 2) : 1.23;
  const animation = useArrival(Number(compare) + 2 * index);
  const saved = library.ideas?.includes(cut);
  const frame = (original: boolean) => {
    const style = original ? undefined : cut;
    const label = original ? (uri ? t.original : c.long) : c.cuts[cut].name;
    return (
      <Animated.View
        style={{
          alignItems: 'center',
          gap: 8,
          opacity: animation,
          transform: [
            {
              translateX: animation.interpolate({
                inputRange: [0, 1],
                outputRange: [(original ? 1 : -1) * width * 0.15, 0],
              }),
            },
          ],
        }}
      >
        {uri ? (
          <Portrait
            uri={uri}
            width={size}
            fit={fit}
            frame={flow.frame}
            change={change}
            cut={style}
            editable={!compare}
          />
        ) : (
          <View style={arch(size)}>
            <Example
              label={label}
              cut={style}
              tee={index === 1}
              width={size}
              height={size * ratio}
            />
          </View>
        )}
        {compare && <Caption strong>{label}</Caption>}
      </Animated.View>
    );
  };
  return (
    <>
      <Row>
        <Option
          label={c.detail}
          segment
          selected={!compare}
          onPress={() => toggle(false)}
        />
        <Option
          label={t.compare}
          segment
          selected={compare}
          onPress={() => toggle(true)}
        />
      </Row>
      <Row>
        {compare && frame(true)}
        {frame(false)}
      </Row>
      <View>
        <Caption>{uri ? c.sticker : c.example}</Caption>
        {uri && !compare && (
          <>
            <Caption>{c.move}</Caption>
            <Adjustments fit={fit} change={change} />
          </>
        )}
      </View>
      <Clothes flow={flow} />
      <View style={{ gap: 4 }}>
        {uri && <Caption>{c.note}</Caption>}
        <Action
          label={saved ? c.open : c.save}
          onPress={flow.save}
          disabled={!library.ideas || library.saving}
        />
        <QuietLink
          label={c.another}
          onPress={() => flow.go('legacy')}
          disabled={library.saving}
        />
      </View>
    </>
  );
}
