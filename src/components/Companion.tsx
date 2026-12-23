import React, { createContext, useContext } from 'react';
import { Animated } from 'react-native';
import type { CompanionLook } from '../storage/schema';
import { useFloat } from './onboarding/motion';
import { Tenue } from './Tenue';

/** The look chosen in Tu Tenue, for the screens where Tenue goes along the whole way. */
export const CompanionScope = createContext<CompanionLook>('classic');

type Props = Pick<React.ComponentProps<typeof Tenue>, 'mood' | 'colors'> & {
  look?: CompanionLook;
  size: number;
};

export function Companion({ look, size, mood, colors }: Props) {
  const chosen = useContext(CompanionScope);
  const worn = look ?? chosen;
  return (
    <Tenue
      size={size}
      mood={mood}
      colors={colors}
      kind={worn === 'scarf' ? 'scarf' : 'shirt'}
      scene={worn === 'classic' || worn === 'scarf' ? undefined : worn}
    />
  );
}

/** The same one, breathing: it stays still when the person asked for less motion. */
export function FloatingCompanion(props: Props) {
  const drift = useFloat();
  return (
    <Animated.View
      style={{
        transform: [
          {
            translateY: drift.interpolate({
              inputRange: [0, 1],
              outputRange: [-2, 2],
            }),
          },
        ],
      }}
    >
      <Companion {...props} />
    </Animated.View>
  );
}
