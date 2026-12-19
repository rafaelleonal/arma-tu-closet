import { useState, useEffect } from 'react';
import { Image } from 'react-native';
import { usePhotoBrightness } from '../../../hooks/usePhotoBrightness';
import {
  validPoints,
  project,
  guideLine,
  boundedPan,
  zoomAt,
  type Point,
} from './geometry';
import { sampleGuide, type Sample } from './samples';
const center = { x: 0.5, y: 0.5 };
const initialPoint = { x: 0.5, y: 0.37 };
export function useHairEditor(uri?: string, example?: Sample) {
  const [tool, setTool] = useState<'light' | 'crop' | 'rotation'>(
    example === 'M06' ? 'light' : 'crop',
  );
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [ratio, setRatio] = useState(1);
  useEffect(() => {
    if (!uri) return;
    let current = true;
    Image.getSize(
      uri,
      (width, height) => {
        if (current && width && height) setRatio(width / height);
      },
      () => {
        /* The image loader reports errors. */
      },
    );
    return () => {
      current = false;
    };
  }, [uri]);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [angle, setAngle] = useState(0);
  const [light, setLight] = useState(0);
  const [original, setOriginal] = useState(false);
  const [points, setPoints] = useState<Point[]>([]);
  const [point, setPoint] = useState<Point>(initialPoint);
  const [goal, setGoal] = useState<'eyes' | 'jaw'>('eyes');
  const [height, setHeight] = useState(0);
  const [error, setError] = useState(false);
  const brightness = usePhotoBrightness(uri, example);
  function resetGuide() {
    setPoints([]);
    setHeight(0);
    setError(false);
    setPoint(initialPoint);
  }
  function reset() {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setAngle(0);
    setLight(0);
    setOriginal(false);
    resetGuide();
  }
  const [source, setSource] = useState({ uri, example });
  if (source.uri !== uri || source.example !== example) {
    setSource({ uri, example });
    setRatio(1);
    reset();
    setLoading(true);
    setFailed(false);
    setTool(example === 'M06' ? 'light' : 'crop');
  }
  const transform = { ...pan, angle, zoom };
  const sample = sampleGuide(example);
  const anchors = example
    ? sample.anchors.map((p) => project(p, transform))
    : points;
  const line = guideLine(anchors, goal, height);
  function pin() {
    if (points.length === 0) {
      setPoints([point]);
      setPoint({ x: point.x, y: Math.min(0.95, point.y + 0.3) });
    } else if (validPoints(points[0], point)) {
      setPoints([points[0], point]);
      setError(false);
      return true;
    } else setError(true);
    return false;
  }
  function move(pos: Point) {
    setPan(boundedPan(pos, zoom, ratio, angle));
    resetGuide();
  }
  function scale(next: number, at = center) {
    setPan(zoomAt(transform, next, at, ratio));
    setZoom(next);
    resetGuide();
  }
  function rotate(deg: number) {
    setPan(boundedPan(pan, zoom, ratio, deg));
    setAngle(deg);
    resetGuide();
  }
  return {
    tool,
    setTool,
    loading,
    setLoading,
    failed,
    setFailed,
    /** Width over height of the person's photo, as it is shown. */
    ratio,
    ...transform,
    move,
    scale,
    rotate,
    light,
    setLight,
    original,
    setOriginal,
    points,
    point,
    setPoint,
    goal,
    setGoal,
    height,
    setHeight,
    error,
    anchors,
    target: line?.target,
    line,
    lines: sample.lines,
    pin,
    reset,
    resetGuide,
    brightness,
  };
}
export type HairEditor = ReturnType<typeof useHairEditor>;
