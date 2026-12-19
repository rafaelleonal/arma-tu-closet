import React, { useState } from 'react';
import { Pressable, Image, View, Text } from 'react-native';
import { useCopy } from '../../i18n';
import { useUI } from '../ui';
import { QuietLink } from '../try-on/Mirror';
import { faceFrame, type Point, type Frame } from './fit';

export function FramedImage({
  uri,
  label,
  width,
  frame,
  onError,
}: {
  uri: string;
  label: string;
  width: number;
  frame?: Frame;
  onError?: () => void;
}) {
  const { zoom, top, left } = frame ?? { zoom: 1, top: 0, left: 0 };
  return (
    <Image
      source={{ uri }}
      resizeMode="contain"
      accessibilityLabel={label}
      onError={onError}
      style={{
        position: 'absolute',
        width: width * zoom,
        height: width * 1.2 * zoom,
        left: left * width,
        top: top * 1.2 * width,
      }}
    />
  );
}

export function Framing({
  uri,
  width,
  frame,
  onFrame,
  onError,
}: {
  uri: string;
  width: number;
  frame?: Frame;
  onFrame: (frame?: Frame) => void;
  onError: () => void;
}) {
  const { palette: p } = useUI();
  const { hair: c } = useCopy();
  const [eyes, mark] = useState<Point>();
  const [invalid, setInvalid] = useState(false);
  const hint = invalid ? c.missed : eyes ? c.chin : c.eyes;
  const height = width * 1.2;
  function reset() {
    mark(undefined);
    setInvalid(false);
    onFrame(undefined);
  }
  function tap(point: Point) {
    if (!eyes) {
      mark(point);
      setInvalid(false);
      return;
    }
    const crop = faceFrame(eyes, point);
    mark(undefined);
    setInvalid(!crop);
    onFrame(crop);
  }
  return (
    <>
      <Pressable
        disabled={!!frame}
        accessibilityRole={frame ? 'image' : 'button'}
        accessibilityLabel={frame ? c.framed : hint}
        onPress={({ nativeEvent }) => {
          // React Native Web delivers a click with offsets, native uses local touch coordinates.
          const e = nativeEvent as typeof nativeEvent & {
            offsetX?: number;
            offsetY?: number;
          };
          const x = (e.locationX ?? e.offsetX ?? NaN) / width;
          const y = (e.locationY ?? e.offsetY ?? NaN) / height;
          if (Number.isFinite(x) && Number.isFinite(y)) tap({ x, y });
        }}
        style={{
          width,
          height,
          overflow: 'hidden',
          backgroundColor: p.art,
          borderRadius: 20,
        }}
      >
        <View pointerEvents="none" style={{ width, height }}>
          <FramedImage
            width={width}
            uri={uri}
            frame={frame}
            label={c.choose}
            onError={onError}
          />
          {eyes && (
            <View
              style={{
                position: 'absolute',
                width: 12,
                height: 12,
                borderRadius: 6,
                borderWidth: 2,
                borderColor: p.onInk,
                backgroundColor: p.ink,
                left: width * eyes.x - 6,
                top: height * eyes.y - 6,
              }}
            />
          )}
        </View>
      </Pressable>
      {frame ? (
        <QuietLink label={c.reset} onPress={reset} />
      ) : (
        <Text
          accessibilityLiveRegion="polite"
          style={{ color: p.ink, paddingTop: 8, textAlign: 'center' }}
        >
          {hint}
        </Text>
      )}
    </>
  );
}
