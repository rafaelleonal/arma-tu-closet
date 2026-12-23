import React, { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Palette } from '../../theme/ThemeProvider';
import { useUI } from '../ui';
import { WardrobeIcon } from '../WardrobeIcon';
import { useCopy } from '../../i18n';

export const MIN_TEMPERATURE = -30;
export const MAX_TEMPERATURE = 55;

/** A press changes the value once; holding it keeps changing it. */
function useHold(step: () => void) {
  const latest = useRef(step);
  const timers = useRef<{
    wait?: ReturnType<typeof setTimeout>;
    repeat?: ReturnType<typeof setInterval>;
  }>({});
  useEffect(() => {
    latest.current = step;
  });
  function stop() {
    clearTimeout(timers.current.wait);
    clearInterval(timers.current.repeat);
    timers.current = {};
  }
  useEffect(() => stop, []);
  return {
    onPress: () => latest.current(),
    onLongPress: () => {
      stop();
      timers.current.repeat = setInterval(() => latest.current(), 90);
    },
    onPressOut: stop,
  };
}

function StepButton({
  sign,
  label,
  disabled,
  onStep,
}: {
  sign: string;
  label: string;
  disabled: boolean;
  onStep: () => void;
}) {
  const { palette } = useUI();
  const styles = createStyles(palette);
  const hold = useHold(onStep);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      delayLongPress={350}
      {...hold}
      style={({ pressed }) => [
        styles.step,
        disabled && { opacity: 0.35 },
        pressed && { opacity: 0.6 },
      ]}
    >
      <Text style={styles.sign}>{sign}</Text>
    </Pressable>
  );
}

/**
 * The weather the person sets by hand: a temperature and whether it rains. It is today's weather
 * in manual mode and the fallback when the automatic one has no recent reading.
 */
export function ManualWeather({
  temperatureC,
  raining,
  onTemperature,
  onRaining,
}: {
  temperatureC: number;
  raining: boolean;
  /** Receives the change, so a held button always adds to the latest value. */
  onTemperature: (delta: number) => void;
  onRaining: (raining: boolean) => void;
}) {
  const { palette } = useUI();
  const styles = createStyles(palette);
  const t = useCopy();
  const degrees = Math.round(temperatureC);
  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 8,
      }}
    >
      <View style={styles.stepper}>
        <StepButton
          sign="−"
          label={t.manualWeather.lower}
          disabled={degrees <= MIN_TEMPERATURE}
          onStep={() => onTemperature(-1)}
        />
        <Text
          accessibilityLabel={t.manualWeather.degrees(degrees)}
          accessibilityLiveRegion="polite"
          style={styles.value}
        >
          {degrees}°
        </Text>
        <StepButton
          sign="+"
          label={t.manualWeather.raise}
          disabled={degrees >= MAX_TEMPERATURE}
          onStep={() => onTemperature(1)}
        />
      </View>
      <Pressable
        accessibilityRole="switch"
        aria-checked={raining}
        accessibilityState={{ checked: raining }}
        accessibilityLabel={t.manualWeather.raining}
        onPress={() => onRaining(!raining)}
        style={{
          backgroundColor: raining ? palette.rust : palette.white,
          minHeight: 44,
          borderRadius: 24,
          paddingHorizontal: 9,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 7,
        }}
      >
        <WardrobeIcon
          name="rain"
          size={18}
          color={raining ? palette.paper : palette.ink}
        />
        <Text
          style={{
            fontSize: 14,
            fontWeight: '600',
            color: raining ? palette.paper : palette.ink,
          }}
        >
          {raining ? t.plans.rain : t.plans.dry}
        </Text>
      </Pressable>
    </View>
  );
}

const createStyles = (palette: Palette) =>
  StyleSheet.create({
    stepper: { flexDirection: 'row', alignItems: 'center', gap: 3 },
    step: {
      width: 44,
      height: 44,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: palette.line,
      backgroundColor: palette.wash,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sign: { fontSize: 20, lineHeight: 24, color: palette.ink },
    value: {
      minWidth: 48,
      textAlign: 'center',
      fontSize: 20,
      letterSpacing: -0.4,
      color: palette.ink,
    },
  });
