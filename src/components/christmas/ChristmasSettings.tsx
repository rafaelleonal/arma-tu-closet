import React from 'react';
import { Image, Text, View } from 'react-native';
import { setChristmasIcon } from '../../../modules/theme-ink/index';
import { useCopy } from '../../i18n';
import { useTheme } from '../../theme/ThemeProvider';
import type { AppearanceSettingsProps } from '../AppearanceSettings';
import { Toggle } from '../Toggle';
import { Greeting } from './Greeting';

export function ChristmasSettings({
  value,
  onChange,
}: AppearanceSettingsProps) {
  const { christmas, isDark, palette, iconFailed } = useTheme();
  const c = useCopy().christmas;
  const enabled = value.christmasEnabled !== false;
  return (
    <View style={{ marginTop: 20 }}>
      {christmas && <Greeting />}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: palette.ink, fontSize: 15, fontWeight: '600' }}>
            {c.title}
          </Text>
          <Text
            style={{
              color: palette.muted,
              fontSize: 13,
              lineHeight: 18,
              marginTop: 3,
            }}
          >
            {c.dates}
          </Text>
        </View>
        <Toggle
          label={c.title}
          value={enabled}
          onChange={(christmasEnabled) =>
            onChange({ ...value, christmasEnabled })
          }
        />
      </View>
      {!!setChristmasIcon && enabled && (
        <View
          style={{
            marginTop: 16,
            flexDirection: 'row',
            gap: 12,
            alignItems: 'center',
          }}
        >
          <Image
            accessibilityIgnoresInvertColors
            source={
              isDark
                ? require('../../../assets/brand/nochebuena-dark.png')
                : require('../../../assets/brand/nochebuena.png')
            }
            style={{ width: 44, height: 44, borderRadius: 11 }}
          />
          <View style={{ flex: 1 }}>
            <Text
              style={{ color: palette.ink, fontSize: 14, fontWeight: '600' }}
            >
              {c.icon}
            </Text>
            <Text
              style={{
                color: palette.muted,
                fontSize: 12,
                lineHeight: 17,
                marginTop: 3,
              }}
            >
              {c.alert}
            </Text>
          </View>
          <Toggle
            label={c.icon}
            value={!!value.christmasIcon}
            onChange={(christmasIcon) => onChange({ ...value, christmasIcon })}
          />
        </View>
      )}
      {iconFailed && (
        <Text
          accessibilityRole="alert"
          style={{ color: palette.ink, marginTop: 8 }}
        >
          {c.failed}
        </Text>
      )}
    </View>
  );
}
