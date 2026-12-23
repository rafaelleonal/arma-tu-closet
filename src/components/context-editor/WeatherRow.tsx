import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { getEffectiveWeatherContext } from '../../weather/helpers';
import type { WeatherSettings } from '../../weather/types';
import { useI18n } from '../../i18n';
import { useUI } from '../ui';
import { WardrobeIcon } from '../WardrobeIcon';

function weatherIcon(raining: boolean, code?: number) {
  return raining ? 'rain' : code === 0 ? 'sun' : 'thermometer';
}

export function WeatherRow({
  settings,
  manual,
  expanded,
  toggle,
}: {
  settings: WeatherSettings;
  manual: { temperatureC: number; raining: boolean };
  expanded: boolean;
  toggle: () => void;
}) {
  const { t, locale } = useI18n();
  const { palette: p } = useUI();
  const { source } = getEffectiveWeatherContext(
    manual,
    settings,
    new Date().toISOString(),
  );
  const snap = source === 'automatic' ? settings.snapshot : undefined;
  const raining = snap?.raining ?? manual.raining;
  const degrees = Math.round(snap?.temperatureC ?? manual.temperatureC);
  const title = snap ? settings.location?.name : t.plans.manual;
  const conditions = raining ? t.plans.rain : t.plans.dry;
  const time = snap
    ? new Date(snap.fetchedAt).toLocaleTimeString(locale, {
        hour: 'numeric',
        minute: '2-digit',
      })
    : '';
  const subtitle = snap
    ? [t.weather.automatic, time, raining ? t.plans.rain : null]
        .filter(Boolean)
        .join(' · ')
    : conditions;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded }}
      onPress={toggle}
      style={{
        paddingHorizontal: 15,
        paddingVertical: 18,
        borderRadius: 21,
        backgroundColor: p.white,
        flexDirection: 'row',
        gap: 13,
        alignItems: 'center',
      }}
    >
      <WardrobeIcon
        name={weatherIcon(raining, snap?.weatherCode)}
        size={27}
        color={p.ink}
      />
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={{ fontWeight: '600', color: p.ink, fontSize: 18 }}>
          {degrees}° · {title}
        </Text>
        <Text style={{ fontSize: 14, color: p.muted }}>{subtitle}</Text>
      </View>
      <View style={{ transform: [{ rotate: expanded ? '-90deg' : '90deg' }] }}>
        <WardrobeIcon name="next" color={p.ink} size={16} />
      </View>
    </Pressable>
  );
}
