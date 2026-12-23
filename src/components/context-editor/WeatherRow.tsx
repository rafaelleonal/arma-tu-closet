import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { getEffectiveWeatherContext } from '../../weather/helpers';
import type { WeatherSettings } from '../../weather/types';
import { useI18n } from '../../i18n';
import { useUI } from '../ui';
import { WardrobeIcon } from '../WardrobeIcon';

function weatherIcon(
  raining: boolean,
  code?: number,
): 'rain' | 'sun' | 'thermometer' {
  return raining ? 'rain' : code === 0 ? 'sun' : 'thermometer';
}

/** What the row says: the place, the degrees in use and whether they are manual. */
function useSummary(
  settings: WeatherSettings,
  manual: { temperatureC: number; raining: boolean },
) {
  const { t, locale } = useI18n();
  const { source } = getEffectiveWeatherContext(
    manual,
    settings,
    new Date().toISOString(),
  );
  const city =
    settings.mode === 'automatic' ? settings.location?.name : undefined;
  const snap = source === 'automatic' ? settings.snapshot : undefined;
  const { raining, temperatureC } = snap ?? manual;
  // With a city chosen and no forecast yet, the city shows and the degrees say they are manual.
  const notes = snap
    ? [
        t.weather.automatic,
        new Date(snap.fetchedAt).toLocaleTimeString(locale, {
          hour: 'numeric',
          minute: '2-digit',
        }),
        raining && t.plans.rain,
      ]
    : [city && t.plans.waiting, raining ? t.plans.rain : t.plans.dry];
  return {
    icon: weatherIcon(raining, snap?.weatherCode),
    degrees: Math.round(temperatureC),
    title: city ?? t.plans.manual,
    subtitle: notes.filter(Boolean).join(' · '),
  };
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
  const { palette: p } = useUI();
  const { icon, degrees, title, subtitle } = useSummary(settings, manual);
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
      <WardrobeIcon name={icon} size={27} color={p.ink} />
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
