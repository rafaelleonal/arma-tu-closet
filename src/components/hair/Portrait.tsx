import React, { useRef } from 'react';
import { Platform, type ViewStyle, View } from 'react-native';
import { useCopy } from '../../i18n';
import type { Cut } from '../../storage/hairIdeas';
import { useUI } from '../ui';
import { Link } from '../try-on/StudioControls';
import { Hair, arch } from './Art';
import { FramedImage } from './Framing';
import { adjust, type Fit, type Frame } from './fit';

type Props = { fit: Fit; change: (next: Fit) => void };
export function Portrait({
  uri,
  width,
  fit,
  change,
  cut,
  editable,
  frame,
}: {
  uri: string;
  width: number;
  cut?: Cut;
  editable: boolean;
  frame?: Frame;
} & Props) {
  const start = useRef({ fit, x: 0, y: 0 });
  const { palette: p } = useUI();
  const t = useCopy();
  const height = width * 1.2;
  const dragStyle =
    Platform.OS === 'web' && editable
      ? ({ touchAction: 'none', userSelect: 'none' } as ViewStyle)
      : undefined;
  return (
    <View
      onStartShouldSetResponder={() => editable}
      onResponderGrant={({ nativeEvent: e }) => {
        start.current = { fit, x: e.pageX, y: e.pageY };
      }}
      onResponderMove={({ nativeEvent: e }) => {
        const origin = start.current;
        change(
          adjust(
            origin.fit,
            (e.pageX - origin.x) / width,
            (e.pageY - origin.y) / height,
          ),
        );
      }}
      onResponderTerminationRequest={() => !editable}
      style={[
        arch(width),
        dragStyle,
        {
          width,
          height,
          backgroundColor: p.art,
        },
      ]}
    >
      <View pointerEvents="none" style={{ width, height }}>
        <FramedImage
          uri={uri}
          width={width}
          frame={frame}
          label={cut ? t.hair.sticker : t.tryOn.original}
        />
      </View>
      {cut && (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: (fit.x - fit.size / 2) * width,
            top: fit.y * height,
          }}
        >
          <Hair cut={cut} size={fit.size * width} />
        </View>
      )}
    </View>
  );
}
export function Adjustments({ fit, change }: Props) {
  const c = useCopy().hair;
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-evenly',
        flexWrap: 'wrap',
      }}
    >
      <Link
        icon="−"
        label={c.smaller}
        onPress={() => change(adjust(fit, 0, 0, -0.05))}
      />
      <Link
        icon="←"
        label={c.left}
        onPress={() => change(adjust(fit, -0.02))}
      />
      <Link
        icon="↑"
        label={c.up}
        onPress={() => change(adjust(fit, 0, -0.02))}
      />
      <Link
        icon="↓"
        label={c.down}
        onPress={() => change(adjust(fit, 0, 0.02))}
      />
      <Link
        icon="→"
        label={c.right}
        onPress={() => change(adjust(fit, 0.02))}
      />
      <Link
        icon="+"
        label={c.larger}
        onPress={() => change(adjust(fit, 0, 0, 0.05))}
      />
    </View>
  );
}
