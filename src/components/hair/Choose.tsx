import React, { useState } from 'react';
import { Pressable, View, Text } from 'react-native';
import { cuts, type Cut } from '../../storage/hairIdeas';
import { useCopy } from '../../i18n';
import type { HairFlow } from '../../hooks/useHairFlow';
import { useUI } from '../ui';
import { useSwipe } from '../try-on/useSwipe';
import { QuietLink } from '../try-on/Mirror';
import { STICKER_PAPER } from '../../theme/palettes';
import { arch, Example, GhostScene, Hair } from './Art';
import { Action, Caption, Row } from './Controls';
import { Framing } from './Framing';
import { useFeedback } from '../Feedback';

export function Choose({ flow, width }: { flow: HairFlow; width: number }) {
  const { hair: c } = useCopy();
  const { palette: p } = useUI();
  const { cut, setCut, picker } = flow;
  const reuse = flow.source === 'own' && !!flow.own;
  const { selection } = useFeedback();
  const select = (id: Cut) => {
    selection();
    setCut(id);
  };
  const { pan, tap } = useSwipe((step) =>
    select(cuts[(cuts.indexOf(cut) + step + cuts.length) % cuts.length]),
  );
  const compact = width < 320;
  const size = compact ? 54 : Math.min(90, width * 0.26);
  return (
    <>
      <View {...pan.panHandlers} style={{ gap: compact ? 6 : 14 }}>
        <GhostScene cut={cut} width={width * (compact ? 0.48 : 0.78)} />
        <Caption strong>{c.first}</Caption>
        <Row>
          {cuts.map((id) => (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityState={{ selected: id === cut }}
              accessibilityLabel={c.cuts[id].name}
              onPress={tap(() => select(id))}
              style={{ flex: 1, alignItems: 'center', gap: 7 }}
            >
              <View
                style={{
                  width: size,
                  height: size,
                  borderRadius: size / 2,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: STICKER_PAPER,
                  borderWidth: 3,
                  borderColor: id === cut ? p.rust : p.line,
                }}
              >
                <Hair cut={id} size={size * 0.82} />
                {id === cut && (
                  <Text
                    style={{
                      position: 'absolute',
                      right: -3,
                      top: -4,
                      backgroundColor: p.rust,
                      color: p.onInk,
                      borderRadius: 14,
                      width: 25,
                      lineHeight: 25,
                      textAlign: 'center',
                      fontWeight: '700',
                    }}
                  >
                    ✓
                  </Text>
                )}
              </View>
              <Text
                style={{
                  fontWeight: id === cut ? '700' : '500',
                  color: p.ink,
                  textAlign: 'center',
                }}
              >
                {c.cuts[id].name}
              </Text>
            </Pressable>
          ))}
        </Row>
      </View>
      <View style={{ gap: 5 }}>
        {!reuse && <Caption>{c.advice}</Caption>}
        <Action
          label={reuse ? c.reuse : c.choose}
          disabled={picker.picking}
          onPress={reuse ? () => flow.go('review') : () => flow.pick(false)}
        />
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-evenly',
            columnGap: 10,
          }}
        >
          {!!flow.mirror.length && (
            <QuietLink
              label={c.mirror}
              disabled={picker.picking}
              onPress={() => flow.review('mirror')}
            />
          )}
          <QuietLink
            label={c.demo}
            disabled={picker.picking}
            onPress={() => flow.review('example')}
          />
        </View>
      </View>
    </>
  );
}

export function Review({ flow, width }: { flow: HairFlow; width: number }) {
  const { hair: c } = useCopy();
  const { cut, uri } = flow;
  const [failed, fail] = useState<string>();
  const t = useCopy();
  const w = width * (width < 320 ? 0.56 : 0.82);
  const { palette: p } = useUI();
  return (
    <>
      <View style={{ alignItems: 'center' }}>
        {uri ? (
          <Framing
            key={flow.revision}
            uri={uri}
            width={w}
            frame={flow.frame}
            onFrame={flow.onFrame}
            onError={() => fail(uri)}
          />
        ) : (
          <View style={arch(w)}>
            <Example width={w} height={w * 1.16} tee={false} label={c.long} />
          </View>
        )}
        {uri && uri === failed && (
          <Text style={{ color: p.ink }} accessibilityRole="alert">
            {t.capture.photoFailed}
          </Text>
        )}
        <QuietLink
          label={c.change}
          disabled={flow.picker.picking}
          onPress={() => flow.pick(false)}
        />
      </View>
      <Row>
        <Hair size={56} cut={cut} />
        <Caption strong>{c.cuts[cut].name}</Caption>
      </Row>
      <Caption>{uri ? c.local : c.example}</Caption>
      <Action
        label={c.test}
        disabled={flow.picker.picking || (!!uri && failed === uri)}
        onPress={flow.prepare}
      />
    </>
  );
}
