import React, { useEffect, useRef, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Outfit } from '../domain';
import type { LocalData } from '../storage/local';
import type { useWeather } from '../weather/useWeather';
import type { Autosave } from '../hooks/useAutosave';
import {
  swapTakesPin,
  useDeckSwaps,
  type DeckSwaps,
} from '../hooks/useDeckSwaps';
import type { UpdateData } from '../hooks/useLocalData';
import type { useRecommendations } from '../hooks/useRecommendations';
import {
  FloatingNotice,
  SaveErrorBanner,
  type Tab,
} from '../components/AppChrome';
import { ContextEditor } from '../components/ContextEditor';
import { MotionIn } from '../components/Feedback';
import { ManualBuilder } from '../components/ManualBuilder';
import {
  OutfitSheet,
  SwapSheet,
  type SwapTarget,
} from '../components/OutfitSheets';
import { QaClosetToggle, useQaCloset } from '../components/QaClosetToggle';
import { useUI } from '../components/ui';
import { useCopy } from '../i18n';
import { createOutfitActions } from './actions';
import { withContext, withPlan } from './contextActions';
import { ClosetSheets, type Editor } from './ClosetSheets';
import { HomeFooter } from './HomeFooter';
import { ClosetScreen } from './ClosetScreen';
import { StyleScreen } from './StyleScreen';
import { TodayScreen } from './TodayScreen';
import { useDailyChoice, type DailyChoice } from './useDailyChoice';
import type { TodayIntent } from '../components/try-on/intent';

import { HomeMirror } from './HomeMirror';
import { capture } from '../analytics';
import { useConsent } from '../components/AnalyticsChoice';

export interface HomeShellProps {
  data: LocalData;
  update: UpdateData;
  autosave: Autosave;
  weather: ReturnType<typeof useWeather>;
  recs: ReturnType<typeof useRecommendations>;
  tab: Tab;
  onTab: (tab: Tab) => void;
  onPersonalize: () => void;
}

/** The three tabs plus the sheets and editors they open. */
export function HomeShell(props: HomeShellProps) {
  const { data, update, autosave, weather, recs, tab, onTab } = props;
  const { palette } = useUI();
  const t = useCopy();
  const contentScroll = useContentScroll(tab);
  const [editor, setEditor] = useState<Editor>(null);
  const [contextOpen, setContextOpen] = useState<'plan' | 'city'>();
  const [manualOpen, setManualOpen] = useState(false);
  const [selectedOutfit, setSelectedOutfit] = useState<Outfit | null>(null);
  const [combineItemId, setCombineItemId] = useState<string | null>(null);
  const [swap, setSwap] = useState<SwapTarget | null>(null);
  /** The fitting room, and the garment it opens with when it comes from one. */
  const [tryOn, setTryOn] = useState<Room | null>(null);
  useSection(tab, !!tryOn);
  const choice = useDailyChoice(props);
  const qa = useQaCloset();
  const deckSwaps = useDeckSwaps(recs.recommendations, data.items);
  const actions = createOutfitActions(
    data,
    update,
    autosave,
    () => {
      setSelectedOutfit(null);
      setCombineItemId(null);
    },
    t,
  );
  return (
    <SafeAreaView
      style={[styles.root, { backgroundColor: palette.paper }]}
      edges={['top', 'left', 'right']}
    >
      <SaveErrorBanner
        message={autosave.saveError}
        onRetry={autosave.retrySave}
      />
      <View style={{ flex: 1 }}>
        <ScrollView
          ref={contentScroll}
          contentContainerStyle={contentStyle(tab)}
          keyboardShouldPersistTaps="handled"
        >
          <MotionIn trigger={tab}>
            {tab === 'today' ? (
              <TodayScreen
                data={data}
                update={update}
                recs={recs}
                weather={weather}
                actions={actions}
                swaps={deckSwaps.byIdea}
                onTab={onTab}
                onAdd={() => setEditor('capture')}
                onEditContext={setContextOpen}
                onSwap={(swap, outfit) =>
                  landSwap(deckSwaps, choice, swap, outfit)
                }
                onCombine={setCombineItemId}
                choice={choice}
                covered={!!tryOn}
                onTryOn={(intent) => setTryOn({ intent })}
              />
            ) : null}
            {tab === 'closet' ? (
              <ClosetScreen
                items={qa.items ?? data.items}
                context={recs.context}
                // A test closet is read-only, so nothing it shows reaches the local document.
                update={qa.items ? () => {} : update}
                onAdd={() => setEditor('capture')}
                onEdit={qa.items ? () => {} : setEditor}
                saved={data.savedOutfits}
                onOpen={setSelectedOutfit}
                previewCloset={!!qa.items}
                onTryOn={() => setTryOn({})}
                autosave={autosave}
              />
            ) : null}
            {tab === 'style' ? (
              <StyleScreen
                data={data}
                update={update}
                context={recs.context}
                actions={actions}
                saveError={autosave.saveError}
                onPersonalize={props.onPersonalize}
                onOpenOutfit={setSelectedOutfit}
                onNoticeAfterSave={autosave.noticeAfterSave}
              />
            ) : null}
          </MotionIn>
        </ScrollView>
        <FloatingNotice
          message={autosave.notice}
          onClose={() => autosave.setNotice('')}
        />
        {qa.enabled && tab === 'closet' ? (
          <QaClosetToggle mode={qa.mode} onChange={qa.setMode} />
        ) : null}
      </View>
      <HomeFooter
        props={props}
        preview={!!qa.items}
        onManual={() => setManualOpen(true)}
      />
      <ClosetSheets
        data={data}
        update={update}
        autosave={autosave}
        context={recs.context}
        actions={actions}
        editor={editor}
        setEditor={setEditor}
        combineItemId={combineItemId}
        setCombineItemId={setCombineItemId}
        onTryOn={(itemId) => setTryOn({ itemId })}
      />
      {tryOn && (
        <HomeMirror
          props={props}
          choice={choice}
          tryOn={tryOn}
          close={() => setTryOn(null)}
          show={setSelectedOutfit}
          scroll={() =>
            contentScroll.current?.scrollTo({ y: 0, animated: false })
          }
        />
      )}
      {contextOpen ? (
        <ContextEditor
          startAtCity={contextOpen === 'city'}
          value={data.context}
          weather={data.weather}
          routine={data.lifestyle?.activities}
          plan={recs.plan}
          onClose={() => setContextOpen(undefined)}
          onSave={(value, settings, activity) => {
            update((current) =>
              withPlan(
                withContext(current, value, settings),
                activity,
                recs.today,
              ),
            );
            setContextOpen(undefined);
          }}
        />
      ) : null}
      {manualOpen ? (
        <ManualBuilder
          items={data.items}
          onClose={() => setManualOpen(false)}
          onSave={(outfit) => {
            update((current) => ({
              ...current,
              savedOutfits: [outfit, ...current.savedOutfits],
            }));
            setManualOpen(false);
            onTab('style');
            autosave.noticeAfterSave(t.notices.outfitSaved);
          }}
        />
      ) : null}
      {selectedOutfit ? (
        <OutfitSheet
          data={data}
          outfit={selectedOutfit}
          saved={actions.isSaved(selectedOutfit)}
          saveError={autosave.saveError}
          onClose={() => setSelectedOutfit(null)}
          onFavorite={() => actions.favorite(selectedOutfit)}
          onWorn={() => actions.worn(selectedOutfit)}
          onItem={(item) => {
            setSwap({ outfit: selectedOutfit, category: item.category });
            setSelectedOutfit(null);
          }}
        />
      ) : null}
      {swap ? (
        <SwapSheet
          data={data}
          swap={swap}
          context={recs.context}
          onClose={() => setSwap(null)}
          onResult={(change) => {
            autosave.setNotice(
              change.status === 'swapped'
                ? t.notices.swapped
                : t.problems.swap(change.problem, swap.category),
            );
            if (change.status !== 'swapped') return;
            setSwap(null);
            setSelectedOutfit(change.outfit);
          }}
        />
      ) : null}
    </SafeAreaView>
  );
}

/** A swap stays on the page it was made on, and in the chosen outfit when that was the page. */
function landSwap(
  deck: DeckSwaps,
  choice: DailyChoice,
  { ideaId, outfit: from }: SwapTarget,
  outfit: Outfit,
) {
  const kept = !!ideaId && deck.keep(ideaId, outfit);
  if (swapTakesPin(kept, from, choice.pinned)) choice.focus(outfit, true);
}

function contentStyle(tab: Tab) {
  return [styles.main, tab !== 'style' && styles.scene];
}
const styles = StyleSheet.create({
  root: { flex: 1 },
  scene: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 12 },
  main: {
    padding: 24,
    paddingTop: 16,
    paddingBottom: 50,
    width: '100%',
    maxWidth: 880,
    alignSelf: 'center',
  },
});

function useSection(tab: Tab, covered: boolean) {
  const { choice } = useConsent();
  useEffect(() => {
    if (choice === 'on' && !covered)
      capture({ event: 'section_viewed', section: tab });
  }, [choice, tab, covered]);
}

type Room = { itemId?: string; intent?: TodayIntent };
function useContentScroll(tab: Tab) {
  const contentScroll = useRef<ScrollViewInstance>(null);
  useEffect(() => {
    contentScroll.current?.scrollTo({ y: 0, animated: false });
  }, [tab]);
  return contentScroll;
}
