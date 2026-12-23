import React from 'react';
import { Linking, Platform, Text, View } from 'react-native';
import type { LocalData } from '../storage/local';
import type { UpdateData } from '../hooks/useLocalData';
import { AccountSettings } from '../components/AccountSettings';
import { AnalyticsChoice } from '../components/AnalyticsChoice';
import { AppearanceSettings } from '../components/AppearanceSettings';
import { Sheet, SHEET_BLEED } from '../components/Sheet';
import { Button, Chip, FieldLabel, useUI } from '../components/ui';
import { LanguageSetting } from '../components/LanguageSetting';
import { WearCount } from '../components/style/WearCount';
import { SavedPhotoSetting } from '../components/SavedPhotoSetting';
import { useTryOnRoute } from '../hooks/useAccount';
import { useGarmentAnalysis } from '../hooks/useGarmentAnalysis';
import { useStylistAvailable } from '../hooks/useStylist';
import { useCopy } from '../i18n';

/* eslint-disable @typescript-eslint/no-require-imports -- Same rule as Mi clóset: other builds must not carry this flow. */
const ShoppingDataSetting =
  __DEV__ ||
  (process.env.EXPO_PUBLIC_TENUE_SHOPPING_BETA === '1' && Platform.OS === 'ios')
    ? (
        require('../components/fit-notes/ShoppingDataSetting') as typeof import('../components/fit-notes/ShoppingDataSetting')
      ).ShoppingDataSetting
    : null;
/* eslint-enable @typescript-eslint/no-require-imports */

const ROTATION_DAYS = [0, 3, 7, 14];

/** How the app looks and behaves, apart from the person's style: opened from Mi estilo. */
export function SettingsSheet({
  data,
  update,
  onPersonalize,
  onClose,
}: {
  data: LocalData;
  update: UpdateData;
  /** Goes through the four steps again; garments, photos, saved outfits and history stay. */
  onPersonalize: () => void;
  onClose: () => void;
}) {
  const { palette, s } = useUI();
  const t = useCopy();
  const route = useTryOnRoute();
  const stylist = useStylistAvailable();
  const analysis = useGarmentAnalysis();
  const note = [s.subtitle, { fontSize: 12, lineHeight: 19 }];
  return (
    <Sheet title={t.settings.title} onClose={onClose}>
      <FieldLabel>{t.settings.theme}</FieldLabel>
      <AppearanceSettings
        bleed={SHEET_BLEED}
        value={data.appearance}
        onChange={(appearance) =>
          update((current) => ({ ...current, appearance }))
        }
      />
      <FieldLabel>{t.settings.language}</FieldLabel>
      <LanguageSetting
        value={data.appearance.language}
        onChange={(language) =>
          update((current) => ({
            ...current,
            appearance: { ...current.appearance, language },
          }))
        }
      />
      <FieldLabel>{t.settings.rotation}</FieldLabel>
      <View style={s.wrap}>
        {ROTATION_DAYS.map((days) => (
          <Chip
            key={days}
            label={days ? t.settings.days(days) : t.settings.noWait}
            selected={data.preferences.rotationDays === days}
            onPress={() =>
              update((current) => ({
                ...current,
                preferences: { ...current.preferences, rotationDays: days },
              }))
            }
          />
        ))}
      </View>
      <Button
        secondary
        small
        label={t.settings.personalize}
        onPress={onPersonalize}
        style={{ marginTop: 28, alignSelf: 'flex-start' }}
      />
      <AccountSettings />
      <AnalyticsChoice settings />
      <View
        style={[
          s.panel,
          { marginTop: 24, backgroundColor: palette.wash, gap: 8 },
        ]}
      >
        <Text style={{ color: palette.ink, fontSize: 13, fontWeight: '600' }}>
          {t.settings.dataTitle}
        </Text>
        <Text style={note}>{t.settings.dataPrivacy}</Text>
        {/* A build names only the services it can reach: a store build has neither of these. */}
        {analysis.available ? (
          <Text style={note}>
            {analysis.cloud
              ? t.settings.dataPrivacyAnalysisCloud
              : t.settings.dataPrivacyAnalysis}
          </Text>
        ) : null}
        {stylist ? (
          <Text style={note}>{t.settings.dataPrivacyStylist}</Text>
        ) : null}
        {route?.sends ? (
          <Text style={note}>{t.settings.dataPrivacyTryOn}</Text>
        ) : null}
        <SavedPhotoSetting />
        {ShoppingDataSetting && <ShoppingDataSetting />}
        <WearCount
          own={data.items.filter((item) => !item.isDemo).length}
          count={data.wearHistory.length}
        />
        {/* The weather data's license asks for credit; this is the one place that gives it. */}
        <Text
          accessibilityRole="link"
          onPress={() => void Linking.openURL('https://open-meteo.com/')}
          style={[note, { textDecorationLine: 'underline' }]}
        >
          {t.settings.weatherCredit}
        </Text>
      </View>
    </Sheet>
  );
}
