// Web QA only. Opening this comparison never reads or writes the closet.
import React from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FeedbackProvider } from '../src/components/Feedback';
import { ExampleViewer } from '../src/components/try-on/MirrorDemo';
import { ThemeProvider } from '../src/theme/ThemeProvider';
import { I18nProvider } from '../src/i18n';

export default function Preview() {
  return (
    <SafeAreaProvider>
      <I18nProvider language="es">
        <ThemeProvider themeId="mist">
          <FeedbackProvider enabled={false}>
            <View
              style={{
                flex: 1,
                width: '100%',
                maxWidth: 460,
                alignSelf: 'center',
              }}
            >
              <ExampleViewer
                generated
                onClose={() => window.location.assign('/')}
              />
            </View>
          </FeedbackProvider>
        </ThemeProvider>
      </I18nProvider>
    </SafeAreaProvider>
  );
}
