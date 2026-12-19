import React, { useState } from 'react';
import { Platform, View, Text, Pressable } from 'react-native';
import { useTheme } from '../../../theme/ThemeProvider';
import { useCopy } from '../../../i18n';
import { Row } from '../Controls';
import { limit } from './geometry';

function Button({
  label,
  text,
  onPress,
}: {
  label: string;
  text: string;
  onPress: () => void;
}) {
  const { palette: p } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: pressed ? p.line : p.wash,
      })}
    >
      <Text style={{ fontSize: 21, color: p.ink }}>{text}</Text>
    </Pressable>
  );
}
export function Pad({ move }: { move: (x: number, y: number) => void }) {
  const c = useCopy().hair.editor;
  const buttons = [
    [-1, 0, c.left, '←'],
    [0, -1, c.up, '↑'],
    [0, 1, c.down, '↓'],
    [1, 0, c.right, '→'],
  ] as const;
  return (
    <Row>
      {buttons.map(([x, y, label, text]) => (
        <Button
          key={label}
          label={label}
          text={text}
          onPress={() => move(x, y)}
        />
      ))}
    </Row>
  );
}
type Props = {
  label: string;
  value: number;
  display?: string;
  min: number;
  max: number;
  step: number;
  change: (next: number) => void;
};
export function Adjust({
  label,
  value,
  display,
  min,
  max,
  step,
  change,
}: Props) {
  const c = useCopy().hair.editor,
    { palette: p } = useTheme();
  const [width, setWidth] = useState(0);
  const pos = limit((value - min) / (max - min), 0, 1);
  function update(v: number) {
    change(limit(min + Math.round((v - min) / step) * step, min, max));
  }
  function slide(x: number) {
    if (width > 0) update(min + (x / width) * (max - min));
  }
  return (
    <Row>
      <Text style={{ color: p.ink, fontSize: 13 }}>{label}</Text>
      <Button
        label={c.less + ' ' + label}
        text="−"
        onPress={() => update(value - step)}
      />
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{
          min,
          max,
          now: value,
          text: display ?? String(value),
        }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={({ nativeEvent }) =>
          update(
            value + (nativeEvent.actionName === 'increment' ? step : -step),
          )
        }
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onResponderGrant={(e) => slide(e.nativeEvent.locationX)}
        onResponderMove={(e) => slide(e.nativeEvent.locationX)}
        onResponderTerminationRequest={() => false}
        style={{
          flex: 1,
          height: 44,
          justifyContent: 'center',
          ...(Platform.OS === 'web' ? { touchAction: 'none' } : {}),
        }}
      >
        <View
          pointerEvents="none"
          style={{ height: 5, borderRadius: 4, backgroundColor: p.line }}
        >
          <View
            style={{
              height: 5,
              borderRadius: 4,
              backgroundColor: p.rust,
              width: `${pos * 100}%`,
            }}
          />
          <View
            style={{
              backgroundColor: p.rust,
              width: 18,
              height: 18,
              borderRadius: 10,
              position: 'absolute',
              top: -6.5,
              left: pos * width - 9,
            }}
          />
        </View>
      </View>
      <Button
        label={c.more + ' ' + label}
        text="+"
        onPress={() => update(value + step)}
      />
      <Text
        style={{
          minWidth: 32,
          color: p.ink,
          fontVariant: ['tabular-nums'],
          fontSize: 13,
          textAlign: 'right',
        }}
      >
        {display ?? value}
      </Text>
    </Row>
  );
}
