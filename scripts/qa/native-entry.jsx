/* Private QA entry. No storage hydration, account, network, or personal wardrobe. */
import React from 'react';
import { AppRegistry, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '../../src/theme/ThemeProvider';
import { I18nProvider } from '../../src/i18n';
import { FeedbackProvider } from '../../src/components/Feedback';
import { createDefaultContext } from '../../src/domain';
import { seedWardrobe } from '../../src/domain/seed';
import { PurchaseEntry } from '../../src/components/purchase/PurchaseEntry';
import { useUI } from '../../src/components/ui';

const params = new URLSearchParams(window.location.search);
const language = params.get('lang') === 'en' ? 'en' : 'es';
const context = createDefaultContext();
const fixtures = params.get('fixtures') === '1';
const photos = {
  'demo2-dress-white': '__QA_DRESS__',
  'demo2-shoes-red': '__QA_SHOES__',
};
const items = fixtures
  ? seedWardrobe
      .filter((item) => photos[item.id])
      .map((item) => ({
        ...item,
        id: 'fixture-' + item.id,
        isDemo: false,
        photoUri: photos[item.id],
      }))
  : params.get('demo') === '1'
    ? seedWardrobe
    : [];
function Closet() {
  const { palette: p } = useUI();
  return (
    <View
      testID="native-review"
      style={{ flex: 1, backgroundColor: p.paper, padding: 20 }}
    >
      <Text
        accessibilityRole="header"
        style={{
          color: p.ink,
          fontSize: 28,
          fontWeight: '600',
          marginBottom: 24,
        }}
      >
        {language === 'en' ? 'My closet' : 'Mi clóset'}
      </Text>
      {fixtures && (
        <Text style={{ color: p.muted, marginBottom: 12 }}>
          {language === 'en'
            ? 'QA · Two sample photos'
            : 'QA · Dos fotos de ejemplo'}
        </Text>
      )}
      <PurchaseEntry items={items} context={context} />
    </View>
  );
}
function App() {
  return (
    <SafeAreaProvider
      initialMetrics={{
        frame: {
          x: 0,
          y: 0,
          width: window.innerWidth,
          height: window.innerHeight,
        },
        insets: { top: 0, bottom: 0, left: 0, right: 0 },
      }}
    >
      <I18nProvider language={language}>
        <ThemeProvider
          themeId={params.get('theme') === 'midnight' ? 'midnight' : 'mist'}
        >
          <FeedbackProvider enabled={false}>
            <Closet />
          </FeedbackProvider>
        </ThemeProvider>
      </I18nProvider>
    </SafeAreaProvider>
  );
}
document.documentElement.lang = language;
AppRegistry.registerComponent('NativePurchaseReview', () => App);
AppRegistry.runApplication('NativePurchaseReview', {
  rootTag: document.getElementById('root'),
});
