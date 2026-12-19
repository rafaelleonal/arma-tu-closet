import React, { useState } from 'react';
import { Animated, View, Text, Pressable, StyleSheet } from 'react-native';
import type { StudioProps, Studio } from './PickStage';
import { useCopy } from '../../i18n';
import { useUI } from '../ui';
import { useSwipe } from './useSwipe';
import { Heart, GlassLabel, Pages } from './SceneControls';
import { Preview } from './Preview';
import { useFrame, Guide, GlassSweep } from './MovingFrame';
import { mirrorTitle } from './studio';
import type { TryOnGarment } from './session';

interface Props {
  flow: StudioProps;
  studio: Studio;
  original: boolean;
  toggle: () => void;
  closing: boolean;
}
export function ResultCarousel(props: Props) {
  const [size, measure] = useState({ width: 0, height: 0 });
  return (
    <View
      style={{ flex: 1, minHeight: 86 }}
      onLayout={(e) => measure(e.nativeEvent.layout)}
    >
      {!!size.width && <Scene {...props} {...size} />}
    </View>
  );
}
function Scene({
  flow,
  studio,
  width,
  height,
  original,
  toggle,
  closing,
}: Props & { width: number; height: number }) {
  const { session } = flow;
  const { current, results, other } = studio;
  const c = useCopy().tryOn;
  const { palette: p } = useUI();
  const waiting = session.stage === 'generating';
  const { editing, split, visible } = modes(flow, studio, closing);
  const [held, hold] = useState(false);
  const [photoKey, resetPhoto] = useState(0);

  const index = current ? results.indexOf(current) : -1;
  const { pan, tap } = useSwipe(move);
  function move(d: number) {
    if (!current || results.length < 2 || original) return;
    hold(false);
    studio.show(results[(index + d + results.length) % results.length]);
  }
  const { left, rightBox, start, captionY } = useBounds(
    flow,
    width,
    height,
    split,
    editing,
    closing,
  );

  const choose = (g: TryOnGarment) => {
    if (g === other) {
      // Expand the photo that was tapped, without fading in from the left look.
      left.left.setValue((width + 10) / 2);
      resetPhoto((key) => key + 1);
    }
    studio.prefer(g);
  };
  const main = (
    <Animated.View
      key="main"
      {...(visible ? pan.panHandlers : {})}
      style={[s.glass, left, { backgroundColor: p.art, zIndex: 2 }]}
    >
      <Pressable
        accessibilityRole="button"
        disabled={!visible && !split}
        style={{ flex: 1 }}
        accessibilityLabel={split ? current!.name : c.holdOriginal}
        onLongPress={() => visible && hold(true)}
        delayLongPress={260}
        onPressOut={() => hold(false)}
        onPress={split ? () => choose(current!) : undefined}
      >
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Preview
            key={photoKey}
            session={session}
            look={current}
            original={original || held}
          />
          <GlassSweep running={waiting} />
        </View>
      </Pressable>
      {visible && !held && (
        <PhotoControls
          {...{ flow, studio, index, original, toggle }}
          move={(d) => tap(() => move(d))()}
        />
      )}
    </Animated.View>
  );
  return (
    <>
      {main}
      {split && (
        <Animated.View
          key="other"
          style={[s.glass, rightBox, { backgroundColor: p.art }]}
        >
          <Pressable
            style={{ flex: 1 }}
            accessibilityRole="button"
            accessibilityLabel={other!.name}
            onPress={() => choose(other!)}
          >
            <Preview session={session} look={other} />
          </Pressable>
        </Animated.View>
      )}
      {split && (
        <View style={[s.labels, { top: captionY }]}>
          {[current!, other!].map((g) => (
            <Text
              key={g.key}
              numberOfLines={2}
              style={{
                flex: 1,
                textAlign: 'center',
                color: p.ink,
                fontSize: 13,
                fontWeight: '600',
              }}
            >
              {mirrorTitle(g, [current!, other!])}
            </Text>
          ))}
        </View>
      )}
      <Guide
        width={width}
        height={height}
        compact={editing}
        fromToday={!!start}
        parts={studio.editing?.parts}
        success={studio.actions.saved}
        comparing={split}
      />
    </>
  );
}
function PhotoControls({
  flow,
  studio,
  index,
  original,
  toggle,
  move,
}: Omit<Props, 'closing'> & { index: number; move: (dir: number) => void }) {
  const c = useCopy().tryOn;
  const { results, actions, current } = studio;
  if (original || !current) return <GlassLabel text={c.original} />;
  return (
    <>
      <ResultLabel flow={flow} look={current} />
      {flow.onSave && Array.isArray(studio.pieces) && (
        <Heart
          saved={actions.saved}
          disabled={actions.busy}
          onPress={actions.onSave}
        />
      )}
      <Pages count={results.length} index={index} move={move} />
      <GlassLabel text={c.restore} icon="photo" low onPress={toggle} />
    </>
  );
}
function ResultLabel({
  flow,
  look,
}: {
  flow: StudioProps;
  look: TryOnGarment;
}) {
  const c = useCopy().tryOn;
  const variant = flow.session.variants[look.key];
  if (variant?.status !== 'ready') return null;
  return <GlassLabel text={variant.simulated ? c.simulated : c.previewAI} />;
}
const s = StyleSheet.create({
  glass: { position: 'absolute', overflow: 'hidden', borderRadius: 26 },
  labels: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: 39,
    flexDirection: 'row',
    gap: 12,
  },
});

function modes(flow: StudioProps, studio: Studio, closing: boolean) {
  const waiting = flow.session.stage === 'generating';
  const editing = !waiting && (studio.closet || !!flow.confirmation);
  const split =
    studio.comparing && !!studio.current && !!studio.other && !editing;
  return {
    editing,
    split,
    visible: !editing && !waiting && !split && !closing,
  };
}
function useBounds(
  flow: StudioProps,
  width: number,
  height: number,
  split: boolean,
  editing: boolean,
  closing: boolean,
) {
  const intent = flow.intent;
  const frame = intent?.frame;
  const start = frame
    ? { ...frame, x: frame.x - 16, y: frame.y - flow.insets.top - 56 }
    : undefined;
  const pairWidth = (width - 10) / 2;
  const pairHeight = Math.min(pairWidth * 2.03, height - 47);
  const pairY = Math.max(0, (height - pairHeight - 39) * 0.45);
  const previewHeight = Math.min(height, 365);
  const pair = { width: pairWidth, height: pairHeight, x: 0, y: pairY };
  const box = split
    ? pair
    : editing
      ? {
          width: Math.min(width * 0.58, previewHeight * 0.67),
          height: previewHeight,
          x: 0,
          y: (height - previewHeight) / 2,
        }
      : { width, height, x: 0, y: 0 };
  const left = useFrame(closing && start ? start : box, start);
  const rightBox = useFrame({
    ...pair,
    x: split ? pairWidth + 10 : width + 28,
  });
  return { left, rightBox, start, captionY: pairY + pairHeight + 9 };
}
