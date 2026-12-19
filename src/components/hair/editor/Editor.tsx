import React from 'react';
import { View } from 'react-native';
import type { HairFlow } from '../../../hooks/useHairFlow';
import { useCopy } from '../../../i18n';
import { useTheme } from '../../../theme/ThemeProvider';
import { Action, Caption, Option, Row } from '../Controls';
import { Title } from '../Catalog';
import { Companion } from '../Companion';
import { QuietLink } from '../../try-on/Mirror';
import { Preview } from './Preview';
import { Pad, Adjust } from './Adjust';
import { limit } from './geometry';
import type { HairEditor } from './useHairEditor';

function Tools({ editor: e }: { editor: HairEditor }) {
  const c = useCopy().hair.editor,
    { palette: p } = useTheme();
  const turn = Math.round(e.angle / 90) * 90;
  const preset = limit(Math.round((135 - (e.brightness ?? 80)) * 1.35), 12, 75);
  return (
    <View style={{ gap: 5 }}>
      <View style={{ padding: 3, borderRadius: 25, backgroundColor: p.wash }}>
        <Row>
          {(['crop', 'light', 'rotation'] as const).map((k) => (
            <Option
              key={k}
              segment
              label={c[k]}
              selected={e.tool === k}
              onPress={() => e.setTool(k)}
            />
          ))}
        </Row>
      </View>
      {e.tool === 'crop' && (
        <>
          <Adjust
            label={c.zoom}
            value={Math.round(e.zoom * 10)}
            display={e.zoom.toFixed(1) + '×'}
            min={10}
            max={50}
            step={1}
            change={(n) => e.scale(n / 10)}
          />
          {e.zoom > 1 && (
            <Pad
              move={(x, y) =>
                e.move({ x: e.x + x * 0.025, y: e.y + y * 0.025 })
              }
            />
          )}
        </>
      )}
      {e.tool === 'light' && (
        <>
          <Adjust
            label={c.light}
            value={e.light}
            min={-45}
            max={75}
            step={1}
            change={e.setLight}
          />
          <QuietLink
            label={e.light ? c.undo : c.enhance}
            onPress={() => e.setLight(e.light ? 0 : preset)}
          />
        </>
      )}
      {e.tool === 'rotation' && (
        <>
          <Adjust
            label={c.angle}
            value={e.angle - turn}
            display={e.angle - turn + '°'}
            min={-20}
            max={20}
            step={1}
            change={(n) => e.rotate(turn + n)}
          />
          <QuietLink
            label={c.turn}
            onPress={() => e.rotate(((turn + 90) % 360) + e.angle - turn)}
          />
        </>
      )}
    </View>
  );
}
function tip(c: ReturnType<typeof useCopy>['hair']['editor'], e: HairEditor) {
  if (e.original) return c.comparing;
  if (e.tool === 'rotation') return c.frame;
  if (e.tool === 'crop' && e.zoom > 1) return c.hint;
  if (e.light > 0) return c.check;
  if ((e.brightness ?? 255) < 112) return c.dark;
  return e.tool === 'crop' ? c.hint : c.frame;
}
export function Editor({ flow, width }: { flow: HairFlow; width: number }) {
  const {
      hair: { editor: c },
    } = useCopy(),
    e = flow.editor;
  const profile = flow.exampleId === 'M02';
  const change = () => flow.go('source');
  return (
    <View style={{ gap: 8 }}>
      <Title text={c.title} />
      <Caption>{flow.exampleId ? c.sample : c.privacy}</Caption>
      <Preview
        key={flow.revision}
        flow={flow}
        width={Math.min(254, width * 0.8)}
      />
      {e.failed || profile ? (
        <>
          {e.failed ? (
            <Caption>{c.failed}</Caption>
          ) : (
            <Companion text={c.profile} />
          )}
          <Action label={c.change} onPress={change} />
          <QuietLink label={c.skip} onPress={flow.noPhoto} />
        </>
      ) : (
        <>
          <Row>
            {e.original ? (
              <Caption>{c.before}</Caption>
            ) : (
              <QuietLink
                label={c.original}
                onPress={() => e.setOriginal(true)}
              />
            )}
            <View style={{ flex: 1 }} />
            <QuietLink label={c.reset} onPress={e.reset} />
          </Row>
          <Companion text={tip(c, e)} />
          {!e.original && <Tools editor={e} />}
          <Action
            label={e.original ? c.adjusted : c.accept}
            disabled={e.loading}
            onPress={() =>
              e.original ? e.setOriginal(false) : flow.go('prefs')
            }
          />
          <Row>
            <QuietLink label={c.change} onPress={change} />
            <View style={{ width: 6 }} />
            <QuietLink label={c.skip} onPress={flow.noPhoto} />
          </Row>
        </>
      )}
    </View>
  );
}
