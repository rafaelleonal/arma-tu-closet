import React, { useEffect, useRef, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { portraitAnchors } from '../../../../modules/subject-cutout';
import type { HairFlow } from '../../../hooks/useHairFlow';
import { useCopy } from '../../../i18n';
import { Action, Caption, Option, Row } from '../Controls';
import { Title } from '../Catalog';
import { Companion } from '../Companion';
import { Preview } from './Preview';
import { Pad, Adjust } from './Adjust';
import { QuietLink } from '../../try-on/Mirror';
import { limit, validPoints, project, type Point } from './geometry';

function Marks({ flow }: { flow: HairFlow }) {
  const c = useCopy().hair.editor,
    e = flow.editor;
  const [proposal, setProposal] = useState<Point>();
  const [state, update] = useState<'idle' | 'loading' | 'failed' | 'ready'>(
    'idle',
  );
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  const canSuggest = !!portraitAnchors && flow.uri?.startsWith('file://');
  const waiting = state === 'loading';
  async function suggest() {
    if (!portraitAnchors || !flow.uri || waiting) return;
    update('loading');
    try {
      const result = await portraitAnchors(flow.uri);
      if (!active.current) return;
      if (result) {
        const { ratio, browX, browY, chinX, chinY } = result;
        const brow = project({ x: browX, y: browY }, e, ratio);
        const chin = project({ x: chinX, y: chinY }, e, ratio);
        if (validPoints(brow, chin)) {
          e.setPoint(brow);
          setProposal(chin);
          update('ready');
          return;
        }
      }
    } catch {
      /* Always offer manual placement. */
    }
    if (active.current) update('failed');
  }
  function pin() {
    if (e.pin()) flow.go('guide');
    else if (proposal && !e.points.length) e.setPoint(proposal);
  }
  return (
    <>
      <Companion text={e.points.length ? c.chin : c.brow} />
      {waiting ? (
        <Row>
          <ActivityIndicator />
          <Caption>{c.detecting}</Caption>
        </Row>
      ) : (
        <>
          <Pad
            move={(x, y) =>
              e.setPoint({
                x: limit(e.point.x + x * 0.01, 0, 1),
                y: limit(e.point.y + y * 0.01, 0, 1),
              })
            }
          />
          {e.error && <Caption>{c.invalid}</Caption>}
          {state === 'failed' && <Caption>{c.unavailable}</Caption>}
          {state === 'ready' && <Caption>{c.confirm}</Caption>}
          <Action
            label={e.points.length ? c.pinChin : c.pinBrow}
            onPress={pin}
          />
          {canSuggest && !e.points.length && state !== 'ready' && (
            <QuietLink label={c.detect} onPress={suggest} />
          )}
          {(!!e.points.length || state === 'ready') && (
            <QuietLink
              label={c.remark}
              onPress={() => {
                setProposal(undefined);
                update('idle');
                e.resetGuide();
              }}
            />
          )}
        </>
      )}
    </>
  );
}
function LineControls({ flow }: { flow: HairFlow }) {
  const c = useCopy().hair.editor,
    e = flow.editor;
  if (!e.target)
    return (
      <>
        <Caption>{c.outside}</Caption>
        <Action label={c.edit} onPress={flow.editPhoto} />
      </>
    );
  return (
    <>
      <Row>
        {(['eyes', 'jaw'] as const).map((goal) => (
          <Option
            segment
            key={goal}
            selected={e.goal === goal}
            label={c[goal]}
            onPress={() => {
              e.setGoal(goal);
              e.setHeight(0);
            }}
          />
        ))}
      </Row>
      <Companion text={e.goal === 'eyes' ? c.guideHint : c.jawHint} />
      <Adjust
        label={c.height}
        min={-8}
        max={8}
        step={1}
        value={e.height}
        display={e.height > 0 ? '+' + e.height : String(e.height)}
        change={e.setHeight}
      />
      <Caption>{flow.exampleId ? c.example : c.manual}</Caption>
      <Action label={c.ideas} onPress={flow.useGuide} />
      <QuietLink label={c.edit} onPress={flow.editPhoto} />
    </>
  );
}
export function Guide({ flow, width }: { flow: HairFlow; width: number }) {
  const c = useCopy().hair.editor;
  const marks = flow.stage === 'marks';
  return (
    <View style={{ gap: 8 }}>
      <Title text={marks ? c.marks : c.guide} />
      <Preview flow={flow} width={Math.min(width * 0.8, 254)} guide={!marks} />
      {flow.editor.failed ? (
        <Caption>{c.failed}</Caption>
      ) : marks ? (
        <Marks flow={flow} />
      ) : (
        <LineControls flow={flow} />
      )}
      <QuietLink label={c.noGuide} onPress={flow.recommend} />
    </View>
  );
}
