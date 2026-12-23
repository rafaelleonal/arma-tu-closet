// Private isolated review. No account, persistent store, production closet or camera.
import React from 'react';
import { AppRegistry, Image, Text, View, Modal, Pressable } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '../../src/theme/ThemeProvider';
import { I18nProvider, useCopy } from '../../src/i18n';
import { FeedbackProvider } from '../../src/components/Feedback';
import { Button, useUI } from '../../src/components/ui';
import { createDefaultContext } from '../../src/domain';
import { seedWardrobe } from '../../src/domain/seed';
import { PurchaseEntry } from '../../src/components/purchase/PurchaseEntry';
import { FitScope } from '../../src/components/fit-notes/FitScope';

import { createFitNoteStore } from '../../src/storage/fitNotes';

const params = new URLSearchParams(window.location.search);
const lang = params.get('lang') === 'en' ? 'en' : 'es';
let current = null;
let fail = params.get('fault');
const store = createFitNoteStore({
  async getItem() {
    if (fail === 'load') {
      fail = null;
      throw new Error('QA read failure');
    }
    return current;
  },
  async setItem(_, value) {
    if (fail === 'write') {
      fail = null;
      throw new Error('QA write failure');
    }
    current = value;
  },
  async removeItem() {
    current = null;
  },
});

const photo = '__QA_PHOTO__';
const jacket = '__QA_JACKET__';
const capture = '__QA_STORE__';
const label = '__QA_LABEL__';
const photos = {
  'demo2-dress-white': '__QA_DRESS__',
  'demo2-shoes-red': '__QA_SHOES__',
};
const context = createDefaultContext();
const items = seedWardrobe
  .filter((item) => photos[item.id])
  .map((item) => ({
    ...item,
    id: 'fixture-' + item.id,
    isDemo: false,
    photoUri: photos[item.id],
    cutoutUri: photos[item.id],
  }));
let select;
class ExamplePicker extends React.Component {
  state = { pick: null };
  componentDidMount() {
    select = (pick) => this.setState({ pick });
  }
  componentWillUnmount() {
    select = undefined;
  }
  render() {
    return <PickerPanel pick={this.state.pick} />;
  }
}
function PickerPanel({ pick }) {
  const { palette: p } = useUI();
  if (!pick) return null;
  const finish = (ok) => {
    select(null);
    pick.finish(ok);
  };
  const es = lang === 'es';
  return (
    <Modal
      visible
      transparent={false}
      animationType="none"
      onRequestClose={() => finish(false)}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: p.paper,
          padding: 24,
          justifyContent: 'center',
          alignSelf: 'center',
          width: '100%',
          maxWidth: 450,
          gap: 16,
        }}
      >
        <Text style={{ fontSize: 16, color: p.muted, textAlign: 'center' }}>
          {pick.uri === photo || pick.uri === label
            ? es
              ? 'Cámara de ejemplo'
              : 'Sample camera'
            : es
              ? 'Galería de ejemplo'
              : 'Sample gallery'}
        </Text>
        <Image
          source={{ uri: pick.uri }}
          resizeMode="contain"
          style={{
            width: '100%',
            height: Math.min(530, window.innerHeight * 0.61),
            borderRadius: 20,
          }}
        />
        <Button
          label={es ? 'Usar esta foto' : 'Use this photo'}
          onPress={() => finish(true)}
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => finish(false)}
          style={{
            minHeight: 44,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontSize: 16, color: p.ink }}>
            {es ? 'Cancelar' : 'Cancel'}
          </Text>
        </Pressable>
      </View>
    </Modal>
  );
}
const setup = {
  items,
  store,
  preview: true,
  async isolate(uri) {
    if (fail === 'cutout') return;
    // Only the catalog sample has a paired portrait. The camera path exercises
    // the ordinary comparison when the real fitting service is unavailable.
    if (uri === photo)
      return {
        uri: '__QA_SHOP_CUTOUT__',
        color: fail === 'color' ? undefined : 'azul',
        category: fail === 'unknown' ? undefined : 'layer',
        kind: fail === 'unknown' ? undefined : 'jacket',
      };
    if (uri === capture) return { uri: jacket, color: 'azul' };
  },
  mirrorExample(uri, owned) {
    return uri === jacket &&
      owned.length === 2 &&
      items.every((item) =>
        owned.some((i) => i.id === item.id && i.photoUri === item.photoUri),
      )
      ? 0
      : -1;
  },
  async picker(source, purpose) {
    if (fail === 'cancel') {
      fail = null;
      return { canceled: true, assets: null };
    }
    const uri =
      source === 'library' ? capture : purpose === 'label' ? label : photo;
    if (!(await new Promise((finish) => select({ uri, finish }))))
      return { canceled: true, assets: null };
    return {
      canceled: false,
      assets: [
        {
          uri,
          mimeType: uri === photo ? 'image/jpeg' : 'image/png',
          base64: uri.split(',')[1],
        },
      ],
    };
  },
  async reader(uri) {
    if (fail === 'reader' || (fail === 'label' && uri === label)) {
      fail = null;
      throw new Error('QA unreadable label');
    }
    if (uri === photo) return fail === 'tag' ? ['Talla: M', 'BRUMA'] : [];
    if (uri === capture && fail === 'restore') fail = 'reader';
    if (uri === capture)
      return [
        'BRUMA',
        'Chamarra Índigo',
        'REF. BR-1420',
        ...(fail === 'tag' ? ['Talla: M'] : []),
        'Tallas disponibles',
        'S M L',
      ];
    if (uri === label)
      return ['BRUMA', 'REF. BR-1420', 'Talla M', '100% algodón'];
    throw new Error('Unexpected fixture');
  },
};
function Closet() {
  const { palette: p } = useUI();
  const t = useCopy();

  return (
    <>
      <ExamplePicker />
      <View
        testID="native-review"
        style={{
          flex: 1,
          backgroundColor: p.paper,
          padding: 20,
          width: '100%',
          maxWidth: 620,
          alignSelf: 'center',
        }}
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
          {t.closet.title}
        </Text>
        <FitScope.Provider value={setup}>
          <PurchaseEntry items={items} context={context} />
        </FitScope.Provider>
        <View
          style={{
            paddingTop: 22,
            borderTopWidth: 1,
            borderTopColor: p.line,
            marginTop: 10,
            marginBottom: 12,
            gap: 12,
          }}
        >
          <Text style={{ color: p.muted, fontSize: 15 }}>
            {lang === 'es' ? 'Tu ropa' : 'Your clothes'}
          </Text>
          <View style={{ flexDirection: 'row', gap: 14 }}>
            {Object.values(photos).map((uri, i) => (
              <View key={i} style={{ flex: 1, gap: 7 }}>
                <Image
                  source={{ uri }}
                  resizeMode="contain"
                  style={{
                    width: '100%',
                    height: 180,
                    backgroundColor: p.wash,
                    borderRadius: 12,
                  }}
                />
                <Text style={{ fontSize: 14, color: p.ink }}>
                  {
                    (lang === 'es'
                      ? ['Vestido blanco', 'Zapatos rojos']
                      : ['White dress', 'Red shoes'])[i]
                  }
                </Text>
              </View>
            ))}
          </View>
        </View>
        <Text style={{ fontSize: 14, lineHeight: 20, color: p.muted }}>
          {lang === 'es'
            ? 'Demo · Fotos y reconocimiento simulados. Solo esta sesión.'
            : 'Demo · Simulated photos and recognition. This session only.'}
        </Text>
      </View>
    </>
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
      <I18nProvider language={lang}>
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
document.documentElement.lang = lang;
AppRegistry.registerComponent('FitReview', () => App);
AppRegistry.runApplication('FitReview', {
  rootTag: document.getElementById('root'),
});
