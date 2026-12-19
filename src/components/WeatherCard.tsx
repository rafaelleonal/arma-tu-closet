import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Context, ResolvedPlan } from '../domain';
import type { LocalData } from '../storage/local';
import type { useWeather } from '../weather/useWeather';
import { Tenue } from './Tenue';
import { WardrobeIcon } from './WardrobeIcon';
import { useUI } from './ui';
import { useCopy } from '../i18n';

type Weather = ReturnType<typeof useWeather>;

/**
 * Today's weather and plan in one line: the plan's own name, even when two plans share an
 * occasion. Manual weather is always labeled as manual.
 */
export function WeatherPill({
  data,
  context,
  plan,
  weather,
  onEdit,
}: {
  data: LocalData;
  context: Context;
  plan: ResolvedPlan;
  weather: Weather;
  onEdit: () => void;
}) {
  const { palette } = useUI();
  const t = useCopy();
  const automatic = weather.effective?.source === 'automatic';
  const clear = automatic && data.weather.snapshot?.weatherCode === 0;
  const occasion = plan.activity
    ? t.activities[plan.activity].label
    : t.plans.everyday;
  const degrees = Math.round(
    automatic ? data.weather.snapshot!.temperatureC : context.temperatureC,
  );
  const umbrella = context.raining && degrees >= 20;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.weather.pillLabel(degrees, automatic, occasion)}
      onPress={onEdit}
      style={({ pressed }) => [styles.pill, pressed && { opacity: 0.72 }]}
    >
      {clear ? (
        <WardrobeIcon name="sun" color={palette.ink} size={16} />
      ) : context.raining ? (
        <Tenue
          kind={umbrella ? 'jacket' : undefined}
          scene={umbrella ? 'umbrella' : context.raining ? 'rain' : 'sun'}
          size={34}
        />
      ) : null}
      <Text style={{ flexShrink: 1, fontSize: 13, color: palette.ink }}>
        {degrees}°{automatic ? '' : ` ${t.weather.manualShort}`} · {occasion}
      </Text>
      <Text style={{ fontSize: 11, color: palette.muted }}>▾</Text>
    </Pressable>
  );
}

/**
 * Shown only while automatic weather has no recent data: says the manual one is in use and what
 * to do about it. With recent data the pill already says everything.
 */
export function WeatherNotice({
  weather,
  onChooseCity,
}: {
  weather: Weather;
  onChooseCity: () => void;
}) {
  const { palette } = useUI();
  const t = useCopy();
  if (weather.effective?.source === 'automatic') return null;
  const { missingCity } = weather;
  const busy = weather.loading || weather.locating;
  const failed = !busy && !!weather.error;
  const message = weather.locating
    ? t.city.locating
    : missingCity
      ? t.weather.missingCity
      : weather.loading
        ? t.weather.loading
        : t.weather.usingManual(
            weather.error ? t.weather.errors[weather.error] : '',
          );
  return (
    <View style={styles.notice}>
      <Text
        accessibilityRole={failed ? 'alert' : undefined}
        style={{
          flex: 1,
          fontSize: 12,
          lineHeight: 18,
          color: failed ? palette.rust : palette.muted,
        }}
      >
        {message}
      </Text>
      {busy ? null : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            missingCity ? t.weather.chooseCity : t.weather.refreshLabel
          }
          onPress={missingCity ? onChooseCity : weather.refresh}
          style={styles.link}
        >
          <Text
            style={{ fontSize: 13, fontWeight: '600', color: palette.rust }}
          >
            {missingCity ? t.weather.chooseCity : t.weather.refresh}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 3,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 12,
  },
  link: { minHeight: 44, justifyContent: 'center' },
});
