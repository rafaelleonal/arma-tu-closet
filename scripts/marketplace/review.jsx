/* Isolated, offline design review. Never reads, writes or requests a personal wardrobe. */
import React, { useEffect, useRef, useState } from 'react';
import { AppRegistry, ScrollView, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '../../src/theme/ThemeProvider';
import { I18nProvider } from '../../src/i18n';
import { FeedbackProvider } from '../../src/components/Feedback';
import { createDefaultContext } from '../../src/domain';
import { PurchaseSheet } from '../../src/components/purchase/PurchaseSheet';
import { useReview } from './ReviewUI';
import { Closet, Product, Mirror } from './ReviewPages';
import { Measures } from './ReviewMeasures';

const params = new URLSearchParams(window.location.search);
const language = params.get('lang') === 'en' ? 'en' : 'es';
const theme = params.get('theme') === 'midnight' ? 'midnight' : 'mist';
const context = createDefaultContext();
const empty = [];
function Review() {
  const { p, w, short } = useReview();
  const [page, setPage] = useState('closet');
  const [decision, setDecision] = useState('open');
  const [index, setIndex] = useState(0);
  const [coat, setCoat] = useState(true);
  // Keep the previous, separate rehearsals out of the shopping flow.
  const [chooser, choose] = useState(
    ['photo', 'sale'].includes(params.get('demo')),
  );
  const [values, setValues] = useState(['', '']);
  const [priorDecision, setPriorDecision] = useState('open');
  const [origin, setOrigin] = useState('closet');
  const scroll = useRef(null);
  function go(target) {
    scroll.current?.scrollTo({ y: 0, animated: false });
    if (!['measures', 'edit'].includes(target)) setValues(['', '']);
    setPage(target);
  }
  function product() {
    if (page !== 'mirror') setOrigin(page);
    go('product');
  }
  function decide(next) {
    setPriorDecision(decision);
    setDecision(next);
    go('closet');
  }
  function back() {
    go(
      {
        edit: 'measures',
        measures: 'product',
        product: origin,
        mirror: 'product',
        base: 'closet',
      }[page] || 'closet',
    );
  }
  function switchOutfit() {
    setIndex((v) => 1 - v);
  }
  useEffect(() => {
    if (chooser) return;
    function key(event) {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.metaKey ||
        event.ctrlKey
      )
        return;
      if (event.key === 'Escape' && page !== 'closet') back();
      if (
        (page === 'mirror' || page === 'base') &&
        ['ArrowLeft', 'ArrowRight'].includes(event.key)
      ) {
        event.preventDefault();
        switchOutfit();
      }
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  useEffect(() => {
    const title = document.querySelector(
      '[data-testid="review"] [role="heading"]',
    );
    if (title) {
      document.title = 'Tenue · ' + title.textContent;
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    }
  }, [page]);
  return (
    <>
      <ScrollView
        ref={scroll}
        style={{ backgroundColor: p.paper }}
        contentContainerStyle={{
          flexGrow: 1,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          testID="review"
          style={{
            width: w,
            paddingTop: short ? 8 : 20,
            paddingBottom: short ? 16 : 26,
          }}
        >
          <View key={page} testID={'page-' + page}>
            {page === 'closet' && (
              <Closet
                decision={decision}
                onProduct={product}
                onOutfit={(i) => {
                  setIndex(i);
                  go('base');
                }}
                undo={() => setDecision(priorDecision)}
              />
            )}
            {page === 'product' && (
              <Product
                back={back}
                decision={decision}
                decide={decide}
                tryOn={() => {
                  setCoat(true);
                  go('mirror');
                }}
                measures={() => go('measures')}
              />
            )}
            {['mirror', 'base'].includes(page) && (
              <Mirror
                {...{
                  index,
                  coat,
                  setCoat,
                  back,
                  switchOutfit,
                  product,
                  decision,
                  decide,
                }}
                closetOnly={page === 'base'}
              />
            )}
            {['measures', 'edit'].includes(page) && (
              <Measures
                {...{ back, values, setValues }}
                edit={page === 'edit'}
                open={() => go('edit')}
              />
            )}
          </View>
        </View>
      </ScrollView>
      {chooser && (
        <PurchaseSheet
          items={empty}
          context={context}
          entry={params.get('demo') === 'sale' ? 'sale' : 'title'}
          sampleReview
          onClose={() => choose(false)}
        />
      )}
    </>
  );
}
function App() {
  return (
    <SafeAreaProvider>
      <I18nProvider language={language}>
        <ThemeProvider themeId={theme}>
          <FeedbackProvider enabled={false}>
            <Review />
          </FeedbackProvider>
        </ThemeProvider>
      </I18nProvider>
    </SafeAreaProvider>
  );
}
document.documentElement.lang = language;
AppRegistry.registerComponent('MarketReview', () => App);
AppRegistry.runApplication('MarketReview', {
  rootTag: document.getElementById('root'),
});
