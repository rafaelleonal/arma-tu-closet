import React from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { useCopy } from '../../i18n';
import type { HairFlow } from '../../hooks/useHairFlow';
import Svg, { Path, Rect, Circle } from 'react-native-svg';
import { MotionPressable } from '../Feedback';
import { Caption } from './Controls';
export function PhotoActions({ flow }: { flow: HairFlow }) {
  const {
    hair: { welcome: c },
  } = useCopy();
  const { palette: p, isDark } = useTheme();
  const primary = isDark ? p.rust : p.ink;
  return (
    <View style={{ gap: 8 }}>
      {[false, true].map((camera) => (
        <MotionPressable
          key={String(camera)}
          accessibilityRole="button"
          accessibilityState={{ disabled: flow.picker.picking }}
          disabled={flow.picker.picking}
          onPress={() => flow.pick(camera)}
          style={{
            minHeight: 54,
            borderRadius: 28,
            padding: 12,
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 10,
            borderWidth: 1,
            borderColor: camera ? p.line : primary,
            backgroundColor: camera ? p.wash : primary,
            opacity: flow.picker.picking ? 0.5 : 1,
          }}
        >
          <Svg width={23} height={23} viewBox="0 0 24 24" aria-hidden>
            <Rect
              x={3}
              y={camera ? 6 : 3}
              width={18}
              height={camera ? 15 : 18}
              rx={4}
              fill="none"
              stroke={camera ? p.ink : p.onInk}
              strokeWidth={1.7}
            />
            {camera ? (
              <>
                <Circle
                  cx={12}
                  cy={13}
                  r={4}
                  fill="none"
                  stroke={p.ink}
                  strokeWidth={1.7}
                />
                <Path
                  d="M8 6l1-3h6l1 3"
                  fill="none"
                  stroke={p.ink}
                  strokeWidth={1.7}
                />
              </>
            ) : (
              <>
                <Circle cx={8} cy={8} r={1.5} fill={p.onInk} />
                <Path
                  d="m4 18 5-6 4 4 3-3 5 5"
                  fill="none"
                  stroke={p.onInk}
                  strokeWidth={1.7}
                />
              </>
            )}
          </Svg>
          <Text
            style={{
              color: camera ? p.ink : p.onInk,
              fontSize: 16,
              fontWeight: '700',
            }}
          >
            {camera ? c.camera : c.choose}
          </Text>
        </MotionPressable>
      ))}
      <Caption>{c.privacy}</Caption>
    </View>
  );
}
