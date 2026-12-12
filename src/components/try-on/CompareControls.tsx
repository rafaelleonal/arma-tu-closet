import React, { useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useCopy } from '../../i18n';
import { useUI } from '../ui';

export function CompareControls({
  direct,
  onStep,
  onPreview,
  canPreview,
}: {
  direct: boolean;
  onStep: (step: number) => void;
  onPreview: (active: boolean) => void;
  canPreview: boolean;
}) {
  const copy = useCopy().tryOn;
  const { palette } = useUI();
  const start = useRef({ x: 0, y: 0 });
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <View
        style={direct ? styles.torso : StyleSheet.absoluteFill}
        accessible={false}
        onStartShouldSetResponder={() => true}
        onResponderGrant={({ nativeEvent }) => {
          start.current = { x: nativeEvent.pageX, y: nativeEvent.pageY };
        }}
        onResponderRelease={({ nativeEvent }) => {
          const dx = nativeEvent.pageX - start.current.x;
          const dy = nativeEvent.pageY - start.current.y;
          if (Math.abs(dx) < 36 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
          onStep(dx < 0 ? 1 : -1);
        }}
      />
      {direct ? (
        <View style={styles.arrows} pointerEvents="box-none">
          {[-1, 1].map((step) => (
            <Pressable
              key={step}
              accessibilityRole="button"
              accessibilityLabel={
                step < 0 ? copy.previousLayer : copy.nextLayer
              }
              style={[styles.arrow, { backgroundColor: palette.floating }]}
              onPress={() => onStep(step)}
            >
              <Text
                style={{ color: palette.ink, fontSize: 28, lineHeight: 32 }}
              >
                {step < 0 ? '‹' : '›'}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      {canPreview ? (
        <Pressable
          style={[styles.preview, { backgroundColor: palette.floating }]}
          onPressIn={() => onPreview(true)}
          onPressOut={() => onPreview(false)}
          accessibilityRole="button"
          accessibilityLabel={copy.holdOriginal}
        >
          <Text style={{ color: palette.ink, fontSize: 12 }}>
            {copy.holdOriginal}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}
const styles = StyleSheet.create({
  torso: { position: 'absolute', top: '17%', bottom: '42%', left: 0, right: 0 },
  arrows: {
    position: 'absolute',
    top: '31%',
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  arrow: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  preview: {
    position: 'absolute',
    top: 8,
    right: 10,
    minHeight: 44,
    borderRadius: 22,
    paddingHorizontal: 13,
    justifyContent: 'center',
  },
});
