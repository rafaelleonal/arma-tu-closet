import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { suggestTryOn, fingerprint } from '../domain';
import type { Outfit } from '../domain';
import type { LocalData } from '../storage/local';
import type { useWeather } from '../weather/useWeather';
import type { UpdateData } from '../hooks/useLocalData';
import type { useRecommendations } from '../hooks/useRecommendations';
import { useAiOutfitChoice } from '../hooks/useAiOutfitChoice';
import { useTryOnAvailable } from '../hooks/useTryOn';
import { DemoBanner, type Tab } from '../components/AppChrome';
import type { SwapTarget } from '../components/OutfitSheets';
import {
  ExploreGaps,
  ExploreToggle,
} from '../components/style-goal/ExploreControl';
import { useSwapTray } from '../components/today/SwapTray';
import { DayCover } from '../components/today/DayCover';
import { useTodayPhotos } from '../hooks/useTodayPhotos';
import { usePersonPhoto } from '../hooks/usePersonPhoto';
import type { TodayIntent } from '../components/try-on/intent';
import type { DailyChoice } from './useDailyChoice';
import { Tenue } from '../components/Tenue';

import { TryOnCard } from '../components/try-on/TryOnCard';
import { WearMoreNudge } from '../components/today/WearMoreNudge';
import { WeatherNotice, WeatherPill } from '../components/WeatherCard';
import { TenuePending } from '../components/TenuePending';
import { ClosetStart } from '../components/today/ClosetStart';
import { useUI } from '../components/ui';
import { useI18n, type Copy } from '../i18n';
import { withoutDemo, type OutfitActions } from './actions';

interface TodayScreenProps {
  data: LocalData;
  update: UpdateData;
  recs: ReturnType<typeof useRecommendations>;
  weather: ReturnType<typeof useWeather>;
  actions: OutfitActions;
  /** Swaps made on this screen, by the id of the idea each one replaces. */
  swaps: Record<string, Outfit>;
  onTab: (tab: Tab) => void;
  onAdd: () => void;
  onEditContext: (section: 'plan' | 'city') => void;
  onSwap: (swap: SwapTarget, outfit: Outfit) => void;
  onCombine: (itemId: string) => void;
  onTryOn: (intent?: TodayIntent) => void;
  choice: DailyChoice;
  covered: boolean;
}

/** Height of the example-closet banner and its margin. */
const DEMO_BANNER = 56;

function todayLabel(name: string, locale: string) {
  const date = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());
  return name
    ? `${name} · ${date}`
    : date.charAt(0).toUpperCase() + date.slice(1);
}

export function TodayScreen(props: TodayScreenProps) {
  const { data, update, recs, weather, onTab, onEditContext } = props;
  const { palette } = useUI();
  const { t, locale } = useI18n();
  const tryOn = useTryOnAvailable();
  const date = todayLabel(data.profile.name, locale);
  return (
    <>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 12,
          gap: 5,
        }}
      >
        <View
          style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
          accessible
          accessibilityLabel={t.today.title + '. ' + date}
          accessibilityRole="header"
        >
          <Tenue size={38} />
          <Text
            style={{
              fontSize: 29,
              letterSpacing: -1,
              fontWeight: '600',
              color: palette.ink,
            }}
          >
            {t.today.title}
          </Text>
        </View>
        <View style={{ flexShrink: 1 }}>
          <WeatherPill
            data={data}
            context={recs.context}
            plan={recs.plan}
            weather={weather}
            onEdit={() => onEditContext('plan')}
          />
        </View>
      </View>
      {data.items.some((item) => item.isDemo) ? (
        <View style={{ marginBottom: 16 }}>
          <DemoBanner
            onStart={() => {
              update(withoutDemo);
              onTab('closet');
            }}
          />
        </View>
      ) : null}
      {recs.recommendations.length || props.choice.pinned ? (
        <Recommendations {...props} available={tryOn} />
      ) : (
        <NoOutfits {...props} />
      )}
      {/* Under the day's ideas and their main action: the fitting room is a second question. */}
      {tryOn && !recs.recommendations.length && !props.choice.pinned ? (
        <TryOnCard
          suggested={suggestTryOn(
            data.items,
            recs.context,
            recs.recommendations,
          )}
          onPress={() => props.onTryOn()}
        />
      ) : null}
      <ExploreGaps data={data} context={recs.context} />
      {data.weather.mode === 'automatic' ? (
        <WeatherNotice
          weather={weather}
          onChooseCity={() => onEditContext('city')}
        />
      ) : null}
    </>
  );
}

function Recommendations({
  data,
  update,
  recs,
  actions,
  swaps,
  onSwap,
  onCombine,
  available,
  choice,
  covered,
  onTryOn,
}: TodayScreenProps & { available: boolean }) {
  const photos = useTodayPhotos(data.items, covered);
  const person = usePersonPhoto(covered);
  const pin = choice.pinned;
  const ai = useAiOutfitChoice(recs.recommendations, recs.context);
  const wearMore = recs.wearMoreItem;
  const tray = useSwapTray(data.items, recs.context, onSwap);
  const shown = ai.outfits.map((idea) => swaps[idea.id] ?? idea);
  const ordered = orderCovers(shown, pin, photos);
  const ideaOf = (outfit: Outfit) =>
    ai.outfits[shown.findIndex((value) => value.id === outfit.id)]?.id;
  return (
    <>
      <DayCover
        key={
          ordered.map((o) => ideaOf(o) ?? o.id).join(';') +
          ':' +
          (pin?.id ?? '') +
          String(choice.flat)
        }
        preview={tray.preview}
        outfits={ordered}
        photos={photos}
        person={person}
        choice={choice}
        name={data.profile.name}
        onOpen={available ? onTryOn : undefined}
        compact={data.appearance.outfitLayout === 'compact'}
        canDismiss={(outfit) => !!ideaOf(outfit)}
        reserved={data.items.some((item) => item.isDemo) ? DEMO_BANNER : 0}
        showReasons={data.appearance.showReasons}
        isSaved={actions.isSaved}
        onFavorite={actions.favorite}
        onItem={(outfit, item) =>
          tray.open({ outfit, category: item.category, ideaId: ideaOf(outfit) })
        }
        onDismiss={(outfit) => {
          update((current) => ({
            ...current,
            // A swapped page goes with the idea behind it, or the swap would come back.
            dislikedOutfitIds: [
              ...new Set([
                ...current.dislikedOutfitIds,
                outfit.id,
                ideaOf(outfit) ?? outfit.id,
              ]),
            ],
          }));
          recs.regenerate();
        }}
      />
      {tray.sheet}
      <ExploreToggle data={data} update={update} />
      {wearMore ? (
        <WearMoreNudge item={wearMore} onPress={() => onCombine(wearMore.id)} />
      ) : null}
      {ai.enabled ? <AiChoiceControl choice={ai} /> : null}
    </>
  );
}

/** A quiet link: the idea on screen stays the protagonist. A choice made by AI always says so. */
function AiChoiceControl({
  choice,
}: {
  choice: ReturnType<typeof useAiOutfitChoice>;
}) {
  const { palette, s } = useUI();
  const { t } = useI18n();
  const note = [s.subtitle, { fontSize: 12 }];
  if (choice.status === 'pending')
    return <TenuePending kind="blazer" label={t.today.aiPending} />;
  if (choice.status === 'ready')
    return (
      <Text accessibilityLiveRegion="polite" style={[note, { marginTop: 12 }]}>
        {t.today.aiChosen}
      </Text>
    );
  return (
    <View style={[s.row, { marginTop: 4, gap: 12 }]}>
      <Pressable
        accessibilityRole="button"
        onPress={() => void choice.request()}
        style={{ minHeight: 44, justifyContent: 'center' }}
      >
        <Text
          style={{
            fontSize: 13,
            fontWeight: '600',
            color: palette.rust,
          }}
        >
          {choice.status === 'failed' ? t.common.retry : t.today.aiChoose}
        </Text>
      </Pressable>
      {choice.status === 'failed' ? (
        <Text accessibilityRole="alert" style={[note, { flex: 1 }]}>
          {t.today.aiFailed}
        </Text>
      ) : null}
    </View>
  );
}

function noOutfitsMessage(t: Copy, result: TodayScreenProps['recs']['result']) {
  if (result.outfits.length) return t.today.noMoreIdeas;
  return result.problem ? t.problems.recommendation(result.problem) : '';
}

function NoOutfits({ data, update, recs, onTab, onAdd }: TodayScreenProps) {
  const { t } = useI18n();
  const showPrevious = data.dislikedOutfitIds.length > 0;
  return (
    <>
      <ClosetStart
        first={!data.items.length}
        message={noOutfitsMessage(t, recs.result)}
        showPrevious={showPrevious}
        onAdd={onAdd}
        onCloset={() => onTab('closet')}
        onSecondary={
          showPrevious
            ? () => update((current) => ({ ...current, dislikedOutfitIds: [] }))
            : () => onTab('style')
        }
      />
      {/* Without ideas the toggle still has to be reachable to turn exploring off. */}
      <View style={{ alignItems: 'flex-end', marginTop: 8 }}>
        <ExploreToggle data={data} update={update} />
      </View>
    </>
  );
}

function orderCovers(
  ideas: Outfit[],
  pin?: Outfit,
  photos?: Map<string, string>,
) {
  const next = [...ideas];
  if (pin) {
    const i = next.findIndex((o) => fingerprint(o.items) === pin.id);
    next.unshift(i < 0 ? pin : next.splice(i, 1)[0]);
  } else if (photos) {
    const i = next.findIndex((o) => photos.has(fingerprint(o.items)));
    if (i > 0) next.unshift(...next.splice(i, 1));
  }
  return next;
}
