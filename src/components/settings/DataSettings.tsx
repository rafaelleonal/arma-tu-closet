import React from 'react';
import { Linking, Platform, Text, View } from 'react-native';
import type { LocalData } from '../../storage/local';
import { useTryOnRoute } from '../../hooks/useAccount';
import { useGarmentAnalysis } from '../../hooks/useGarmentAnalysis';
import { useStylistAvailable } from '../../hooks/useStylist';
import { useCopy } from '../../i18n';
import { AccountSettings } from '../AccountSettings';
import { AnalyticsSetting } from '../AnalyticsChoice';
import { FittingDeletion, FittingMemory } from '../SavedPhotoSetting';
import { WearCount } from '../style/WearCount';
import { useUI } from '../ui';
import { ExpandRow, Note, RowGroup } from './rows';

/* eslint-disable @typescript-eslint/no-require-imports -- Same rule as ¿Lo compro?: other builds must not carry this flow. */
const shopping =
  __DEV__ ||
  (process.env.EXPO_PUBLIC_TENUE_SHOPPING_BETA === '1' && Platform.OS === 'ios')
    ? (require('../fit-notes/ShoppingDataSetting') as typeof import('../fit-notes/ShoppingDataSetting'))
    : null;
/* eslint-enable @typescript-eslint/no-require-imports */

/** What the phone keeps, what leaves it and how to undo both. */
export function DataSettings({ data }: { data: LocalData }) {
  const { palette } = useUI();
  const t = useCopy();
  return (
    <View style={{ gap: 16 }}>
      <Text style={{ color: palette.ink, fontSize: 15, lineHeight: 22 }}>
        {t.settings.dataPrivacy}
      </Text>
      <RowGroup>
        <FittingMemory />
        {shopping && <shopping.PhotoPermission />}
        <AnalyticsSetting />
        <SentData />
        <WearCount count={data.wearHistory.length} />
      </RowGroup>
      <RowGroup>
        <FittingDeletion />
        {shopping && <shopping.ShoppingDeletion />}
      </RowGroup>
      <AccountSettings />
      {/* The weather data's license asks for credit; this is the one place that gives it. */}
      <Text
        accessibilityRole="link"
        onPress={() => void Linking.openURL('https://open-meteo.com/')}
        style={{
          color: palette.muted,
          fontSize: 12,
          lineHeight: 19,
          textAlign: 'center',
          textDecorationLine: 'underline',
        }}
      >
        {t.settings.weatherCredit}
      </Text>
    </View>
  );
}

/** A build names only the services it can reach: one that reaches none has no row. */
function SentData() {
  const t = useCopy().settings;
  const route = useTryOnRoute();
  const stylist = useStylistAvailable();
  const analysis = useGarmentAnalysis();
  const notices = [
    route?.sends && t.dataPrivacyTryOn,
    analysis.available &&
      (analysis.cloud ? t.dataPrivacyAnalysisCloud : t.dataPrivacyAnalysis),
    stylist && t.dataPrivacyStylist,
  ].filter((notice) => typeof notice === 'string');
  if (!notices.length) return null;
  return (
    <ExpandRow title={t.sent}>
      {() => notices.map((notice) => <Note key={notice}>{notice}</Note>)}
    </ExpandRow>
  );
}
