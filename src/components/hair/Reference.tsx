import React from 'react';
import { Animated, Text, View, Pressable } from 'react-native';
import { useCopy } from '../../i18n';
import type { HairFlow } from '../../hooks/useHairFlow';
import { STICKER_INK, STICKER_PAPER } from '../../theme/palettes';
import { useUI } from '../ui';
import { useArrival } from '../onboarding/motion';
import { QuietLink } from '../try-on/Mirror';
import { Action, Caption, Row } from './Controls';
import { isDrawing } from '../../storage/hairIdeas';
import { Portrait } from './CatalogPortrait';
import { Companion } from './Companion';
import { Example, HairGhost } from './Art';

export function Library({ flow, width }: { flow: HairFlow; width: number }) {
  const { hair: c } = useCopy();
  const { palette: p } = useUI();
  const { ideas } = flow.library;
  return (
    <>
      <View style={{ gap: 10, flexGrow: 1 }}>
        {ideas?.length === 0 && <Caption>{c.empty}</Caption>}
        {flow.justSaved && <Companion text={c.ready} mood="happy" />}
        {ideas?.map((id) => {
          const name = isDrawing(id)
            ? c.cuts[id].name
            : c.catalog.entries[id].name;
          const size = Math.min(90, width * 0.25);
          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityLabel={name}
              onPress={() =>
                isDrawing(id) ? flow.open(id, false, true) : flow.show(id)
              }
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                padding: 10,
                backgroundColor: p.wash,
                borderRadius: 22,
              }}
            >
              <View style={{ overflow: 'hidden', borderRadius: 16 }}>
                {isDrawing(id) ? (
                  <Example
                    label={c.example}
                    width={size}
                    height={size}
                    tee={false}
                    cut={id}
                  />
                ) : (
                  <Portrait id={id} size={size} />
                )}
              </View>
              <View style={{ flex: 1, gap: 5 }}>
                <Text style={{ color: p.ink, fontSize: 17, fontWeight: '600' }}>
                  {name}
                </Text>
                <Text style={{ color: p.muted, fontSize: 13 }}>
                  {isDrawing(id) ? c.example : c.catalog.synthetic}
                </Text>
              </View>
              <Text style={{ fontSize: 26, color: p.ink }}>›</Text>
            </Pressable>
          );
        })}
      </View>
      <Action label={c.seeAll} onPress={() => flow.go('choose')} />
    </>
  );
}

export function Reference({ flow, width }: { flow: HairFlow; width: number }) {
  const { hair: c } = useCopy();
  const { cut, stage, justSaved, library } = flow;
  const info = c.cuts[cut];
  const salon = stage === 'salon';
  const arrival = useArrival(stage, 420);
  const size = salon ? width - 36 : (width - 44) / 2;
  const serif = {
    color: STICKER_INK,
    fontFamily: 'Georgia',
    textAlign: 'center',
    fontStyle: 'italic',
  } as const;
  return (
    <>
      <Animated.View
        style={{
          backgroundColor: STICKER_PAPER,
          padding: 18,
          borderRadius: 26,
          gap: width < 320 ? 8 : 16,
          opacity: arrival,
          transform: [
            {
              scale: arrival.interpolate({
                inputRange: [0, 1],
                outputRange: [0.91, 1],
              }),
            },
          ],
        }}
      >
        <Row>
          {(salon ? [false] : [false, true]).map((tee) => (
            <View
              key={Number(tee)}
              style={{ overflow: 'hidden', borderRadius: 10 }}
            >
              <Example
                cut={cut}
                tee={tee}
                width={size}
                height={size * (salon ? 1.08 : 1.32)}
                label={info.name}
              />
            </View>
          ))}
        </Row>
        <Text style={[serif, { fontSize: 32, fontWeight: 'bold' }]}>
          {info.name}
        </Text>
        <Text style={{ color: STICKER_INK, fontSize: 17, textAlign: 'center' }}>
          {info.description}
        </Text>
        <View
          style={{ height: 1, backgroundColor: STICKER_INK, opacity: 0.25 }}
        />
        <Text style={[serif, { fontSize: 20 }]}>{info.question}</Text>
        <Text style={{ color: STICKER_INK, textAlign: 'center', fontSize: 12 }}>
          {c.example}
        </Text>
      </Animated.View>
      {!salon && (
        <>
          {justSaved && (
            <Row>
              <HairGhost cut={cut} size={52} />
              <View style={{ flexShrink: 1 }}>
                <Caption strong>{c.saved}</Caption>
              </View>
            </Row>
          )}
          <View>
            <Action
              label={c.show}
              onPress={() => flow.go('salon')}
              disabled={library.saving}
            />
            <QuietLink
              label={c.remove}
              onPress={flow.remove}
              disabled={library.saving}
            />
          </View>
        </>
      )}
    </>
  );
}
