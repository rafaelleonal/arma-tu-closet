import React, { useRef } from 'react';
import {
  Platform,
  ActivityIndicator,
  Image,
  View,
  StyleSheet,
  type GestureResponderEvent,
} from 'react-native';
import Svg, { G, Line, Circle, Polyline } from 'react-native-svg';
import type { HairFlow } from '../../../hooks/useHairFlow';
import { useCopy } from '../../../i18n';
import { useTheme } from '../../../theme/ThemeProvider';
import { exposureLayer, limit, project, type Point } from './geometry';
import type { HairEditor } from './useHairEditor';
function exposure(light: number, example?: string) {
  return Math.pow(2, light / 100) * (example === 'M06' ? 0.6 : 1);
}
/**
 * iOS decodes a picture at its layout size, so one laid out at 1x turns soft when zoomed in. A
 * person's photo is laid out larger and scaled back down.
 */
const DETAIL = 3;
function photoSource(uri?: string, example?: string) {
  return uri
    ? { uri }
    : example?.startsWith('F')
      ? require('../../../../assets/hair/F.jpg')
      : require('../../../../assets/hair/M.jpg');
}
function Gesture({ flow, size }: { flow: HairFlow; size: number }) {
  const e = flow.editor;
  const start = useRef({ x: 0, y: 0, left: 0, top: 0, moved: false });
  const mark = flow.stage === 'marks';
  if (!mark && (flow.stage !== 'edit' || e.original || e.tool !== 'crop'))
    return null;
  function point({ nativeEvent: v }: GestureResponderEvent) {
    return {
      x: limit(v.locationX / size, 0, 1),
      y: limit(v.locationY / size, 0, 1),
    };
  }
  return (
    <View
      style={{
        ...StyleSheet.absoluteFill,
        ...(Platform.OS === 'web' ? { touchAction: 'none' } : {}),
      }}
      onStartShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={(event) => {
        start.current = { ...point(event), left: e.x, top: e.y, moved: false };
        if (mark) e.setPoint(point(event));
      }}
      onResponderMove={(event) => {
        const p = point(event),
          s = start.current;
        if (mark) {
          e.setPoint(p);
          return;
        }
        if (Math.hypot(p.x - s.x, p.y - s.y) * size > 4) s.moved = true;
        if (s.moved) e.move({ x: s.left + p.x - s.x, y: s.top + p.y - s.y });
      }}
      onResponderRelease={(event) => {
        if (!mark && !start.current.moved)
          e.scale(Math.min(5, e.zoom * 2), point(event));
      }}
    />
  );
}
function Dot({ point, r = 0.011 }: { point: Point; r?: number }) {
  return (
    <Circle
      cx={point.x}
      cy={point.y}
      r={r}
      fill="#ffffff"
      stroke="#32264b"
      strokeWidth={0.004}
    />
  );
}
function Overlay({ e }: { e: HairEditor }) {
  if (!e.line) return null;
  const { left, right } = e.line;
  const coords = { x1: left.x, y1: left.y, x2: right.x, y2: right.y };
  return (
    <>
      {e.lines.map((line, i) => {
        const points = line.map((p) => project(p, e));
        return (
          <G key={i}>
            <Polyline
              points={points.map((p) => p.x + ',' + p.y).join(' ')}
              fill="none"
              stroke="white"
              strokeWidth={0.004}
            />
            {points.map((p, j) => (
              <Dot key={j} point={p} r={0.009} />
            ))}
          </G>
        );
      })}
      {!e.lines.length && e.anchors.map((p, i) => <Dot key={i} point={p} />)}
      <Line {...coords} stroke="#32264b" strokeWidth={0.009} />
      <Line
        {...coords}
        stroke="white"
        strokeWidth={0.006}
        strokeDasharray={[0.015, 0.01]}
      />
      <Dot point={left} />
      <Dot point={right} />
    </>
  );
}
/**
 * The picture itself is always a native image. An image inside an Svg whose viewBox is one unit
 * wide is decoded on iOS at one point and shown as a few blurred squares, without any error.
 */
function Photo({
  flow,
  size,
  gain,
}: {
  flow: HairFlow;
  size: number;
  gain: number;
}) {
  const { editor: e, exampleId: example, uri } = flow;
  const detail = uri && size > 100 ? DETAIL : 1;
  const side = size * detail;
  // The same contained box the guide assumes, so light never tints the empty margins.
  const ratio = uri ? e.ratio : 1;
  const width = side * Math.min(1, ratio);
  const height = side * Math.min(1, 1 / ratio);
  const n = Number(example?.slice(1) ?? 1) - 1;
  const light = exposureLayer(gain);
  return (
    <View
      style={{
        position: 'absolute',
        width,
        height,
        left: (size - width) / 2,
        top: (size - height) / 2,
        overflow: 'hidden',
        transform: [{ scale: 1 / detail }],
      }}
    >
      <Image
        source={photoSource(uri, example)}
        accessible={false}
        resizeMode={uri ? 'contain' : 'stretch'}
        fadeDuration={0}
        style={
          uri
            ? { width, height }
            : {
                position: 'absolute',
                width: size * 4,
                height: size * 3,
                left: -(n % 4) * size,
                top: -Math.floor(n / 4) * size,
              }
        }
        onLoad={() => {
          e.setLoading(false);
          e.setFailed(false);
        }}
        onError={() => {
          e.setLoading(false);
          e.setFailed(true);
        }}
      />
      {light && <View style={[StyleSheet.absoluteFill, light]} />}
    </View>
  );
}
export function Preview({
  flow,
  width,
  guide = false,
}: {
  flow: HairFlow;
  width: number;
  guide?: boolean;
}) {
  const { editor: e, exampleId: example } = flow;
  const c = useCopy().hair.editor;
  const { palette: p } = useTheme();
  const size = Math.min(width, 362);
  const d = e.original ? { light: 0, zoom: 1, x: 0, y: 0, angle: 0 } : e;
  const marks = flow.stage === 'marks';
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={c.photo}
      style={{
        width: size,
        height: size,
        alignSelf: 'center',
        borderRadius: Math.min(24, size * 0.22),
        overflow: 'hidden',
        backgroundColor: p.wash,
      }}
    >
      <View
        pointerEvents="none"
        style={{
          width: size,
          height: size,
          transform: [
            { translateX: d.x * size },
            { translateY: d.y * size },
            { rotate: d.angle + 'deg' },
            { scale: d.zoom },
          ],
        }}
      >
        <Photo flow={flow} size={size} gain={exposure(d.light, example)} />
      </View>
      {(guide || marks) && (
        <Svg
          width={size}
          height={size}
          viewBox="0 0 1 1"
          pointerEvents="none"
          style={StyleSheet.absoluteFill}
        >
          {guide && <Overlay e={e} />}
          {marks &&
            [...e.points, e.point].map((pt, i) => (
              <Dot key={i} point={pt} r={0.02} />
            ))}
        </Svg>
      )}
      {e.loading && (
        <View style={{ position: 'absolute', top: '45%', alignSelf: 'center' }}>
          <ActivityIndicator color={p.ink} accessibilityLabel={c.loading} />
        </View>
      )}
      <Gesture flow={flow} size={size} />
    </View>
  );
}
