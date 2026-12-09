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
import { useDeckSwaps } from '../hooks/useDeckSwaps';
import type { UpdateData } from '../hooks/useLocalData';
import type { useRecommendations } from '../hooks/useRecommendations';
import {
  FloatingNotice,
  SaveErrorBanner,
  TabBar,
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
import { ClosetSheets, type Editor } from './ClosetSheets';
import { ClosetScreen } from './ClosetScreen';
import { StyleScreen } from './StyleScreen';
import { TodayScreen } from './TodayScreen';
import { TryOnFlow } from './TryOnFlow';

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

/** Applies an edited context, keeping a newer forecast fetched for the same city while the editor was open. */
function withContext(
  current: LocalData,
  context: LocalData['context'],
  settings: LocalData['weather'],
): LocalData {
  const latest = current.weather.snapshot;
  const snapshot =
    settings.location?.id === current.weather.location?.id &&
    latest &&
    (!settings.snapshot ||
      Date.parse(latest.fetchedAt) > Date.parse(settings.snapshot.fetchedAt))
      ? latest
      : settings.snapshot;
  return {
    ...current,
    context,
    weather: { ...settings, snapshot },
    dislikedOutfitIds: [],
  };
}

/** The three tabs plus the sheets and editors they open. */
export function HomeShell(props: HomeShellProps) {
  const { data, update, autosave, weather, recs, tab, onTab } = props;
  const { palette } = useUI();
  const t = useCopy();
  const contentScroll = useRef<ScrollViewInstance>(null);
  useEffect(() => {
    contentScroll.current?.scrollTo({ y: 0, animated: false });
  }, [tab]);
  const [editor, setEditor] = useState<Editor>(null);
  const [contextOpen, setContextOpen] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [selectedOutfit, setSelectedOutfit] = useState<Outfit | null>(null);
  const [combineItemId, setCombineItemId] = useState<string | null>(null);
  const [swap, setSwap] = useState<SwapTarget | null>(null);
  /** The fitting room, and the garment it opens with when it comes from one. */
  const [tryOn, setTryOn] = useState<{ itemId?: string } | null>(null);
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
          contentContainerStyle={styles.main}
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
                onEditContext={() => setContextOpen(true)}
                onSwap={setSwap}
                onCombine={setCombineItemId}
                onTryOn={() => setTryOn({})}
              />
            ) : null}
            {tab === 'closet' ? (
              <ClosetScreen
                items={qa.items ?? data.items}
                // A test closet is read-only, so nothing it shows reaches the local document.
                update={qa.items ? () => {} : update}
                onAdd={() => setEditor('capture')}
                onEdit={qa.items ? () => {} : setEditor}
                onManual={() => setManualOpen(true)}
                onDemoReady={() =>
                  autosave.noticeAfterSave(t.notices.demoReady)
                }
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
      <TabBar
        tab={tab}
        onChange={(value) => {
          onTab(value);
          autosave.setNotice('');
        }}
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
      {tryOn ? (
        <TryOnFlow
          items={data.items}
          context={recs.context}
          outfits={recs.recommendations}
          itemId={tryOn.itemId}
          onClose={() => setTryOn(null)}
          onCombine={(itemId) => {
            setTryOn(null);
            setCombineItemId(itemId);
          }}
        />
      ) : null}
      {contextOpen ? (
        <ContextEditor
          value={data.context}
          weather={data.weather}
          onClose={() => setContextOpen(false)}
          onSave={(value, settings) => {
            update((current) => withContext(current, value, settings));
            setContextOpen(false);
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
            // A swap made on Hoy stays on its page; any other opens the outfit it produced.
            if (!swap.ideaId || !deckSwaps.keep(swap.ideaId, change.outfit))
              setSelectedOutfit(change.outfit);
          }}
        />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  main: {
    padding: 24,
    paddingTop: 16,
    paddingBottom: 50,
    width: '100%',
    maxWidth: 880,
    alignSelf: 'center',
  },
});
