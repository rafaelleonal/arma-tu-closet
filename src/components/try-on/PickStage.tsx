import React, { useState } from 'react';
import { WardrobeIcon } from '../WardrobeIcon';
import { PhotoMenu } from './PhotoMenu';
import { Reveal } from './SceneControls';
import { useReturn } from './MovingFrame';
import { outfitOf, type TodayIntent } from './intent';
import { WaitingStage } from './WaitingStage';
import { MirrorActions } from './MirrorActions';
import type { DailyChoice } from '../../screens/useDailyChoice';
import {
  Text,
  View,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  ScrollView,
} from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';
import type { Category, Outfit } from '../../domain';
import type { TryOnPhotoProblem } from '../../hooks/useTryOn';
import { useCopy, type Copy } from '../../i18n';
import { useUI } from '../ui';
import { CompareStage } from './CompareStage';
import { Sources } from './Sources';

import { type TryOnGarment } from './session';
import { ResultCarousel } from './ResultCarousel';
import { Builder } from './Builder';
import { Link, MoreOptions } from './StudioControls';
import { SavedFittings } from './SavedFittings';
import { useStudio, type StudioData } from './useStudio';

export type StudioProps = StudioData & {
  insets: EdgeInsets;
  intent?: TodayIntent;
  choice?: DailyChoice;
  onToday?: (o: Outfit, flat?: boolean) => void;
  confirmation?: React.ReactNode;
  onCancel: () => void;
  onEdit: () => void;
  /** The confirmation was opened from Hoy, so leaving it goes back there. */
  direct?: boolean;
  problem?: TryOnPhotoProblem;
  picking: boolean;
  simulated: boolean;
  offline?: boolean;
  saveFailed?: boolean;
  onSaved?: (outfit: Outfit) => void;
  suggestion?: TryOnGarment;
  onLooks: (looks: TryOnGarment[]) => void;
  onPickGarment: (camera: boolean, category: Category) => void;
  onRetake: (looks: TryOnGarment[]) => void;
  onResetBase: () => void;
  onBase: (look: TryOnGarment) => void;
  onClose: () => void;
};

export type Studio = ReturnType<typeof useStudio>;
export function PickStage(flow: StudioProps) {
  const { session, insets, confirmation } = flow;
  const t = useCopy(),
    c = t.tryOn;
  const { palette: p } = useUI();
  const studio = useStudio(flow);
  const [panel, setPanel] = useState<'menu' | 'saved' | 'photo' | 'album'>();
  const [original, toggle] = useState(false);
  const { closing, leave } = useReturn(flow.onClose, !!flow.intent?.frame);
  const loading = session.stage === 'generating';
  const { comparing, closet, adding } = studio;
  const title = sceneTitle(c, flow, studio);
  const dismiss = () => {
    setPanel(undefined);
    studio.setAdding(undefined);
  };
  function back() {
    if (confirmation) return leaveConfirmation(flow, leave);
    if (comparing) return studio.actions.onCompare?.();
    if (original) return toggle(false);
    if (closet && flow.intent && !studio.current) return leave();
    if (closet && studio.results.length) return studio.tab(false);
    if (
      flow.intent &&
      studio.current &&
      Array.isArray(studio.pieces) &&
      flow.onToday
    ) {
      const outfit = outfitOf(studio.pieces);
      return leave(() => flow.onToday?.(outfit));
    }
    leave();
  }
  const height = useWindowDimensions().height - insets.top - insets.bottom;
  const modal = panel ?? adding;
  const showMenu = ![
    loading,
    Boolean(confirmation),
    comparing,
    original,
  ].includes(true);
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: p.paper,
        paddingTop: insets.top,
        paddingBottom: insets.bottom + 8,
        paddingHorizontal: 16,
      }}
      pointerEvents={closing ? 'none' : 'auto'}
    >
      <View style={{ flex: 1 }} aria-hidden={!!modal}>
        <View
          style={{
            height: 56,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <View style={{ width: 44 }}>
            {!loading && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t.common.back}
                style={headerButton}
                onPress={back}
              >
                <WardrobeIcon name="back" size={21} color={p.ink} />
              </Pressable>
            )}
          </View>
          <Text
            accessibilityRole="header"
            adjustsFontSizeToFit
            numberOfLines={1}
            style={{
              fontSize: 23,
              fontWeight: '600',
              letterSpacing: -0.85,
              flexShrink: 1,
              paddingLeft: closet ? 0 : 31,
              color: p.ink,
            }}
          >
            {title}
          </Text>
          <View style={{ width: 44 }}>
            {showMenu && <MenuButton closet={closet} show={setPanel} />}
          </View>
        </View>
        <ResultCarousel
          flow={flow}
          studio={studio}
          original={original}
          toggle={() => toggle(!original)}
          closing={closing}
        />
        <View style={{ maxHeight: Math.max(185, height - 166), marginTop: 10 }}>
          {confirmation ? (
            <Confirmation flow={flow} onSkip={() => leave()} />
          ) : (
            <ScrollView
              contentContainerStyle={{ paddingBottom: 2 }}
              style={{ flexGrow: 0 }}
              showsVerticalScrollIndicator={false}
            >
              <Reveal cue={title + String(loading)}>
                {loading ? (
                  <WaitingStage session={session} onCancel={flow.onCancel} />
                ) : comparing ? (
                  <CompareStage studio={studio} flow={flow} />
                ) : closet ? (
                  <Builder flow={flow} studio={studio} />
                ) : (
                  <MirrorActions
                    flow={flow}
                    studio={studio}
                    original={original}
                    onReturn={() => toggle(false)}
                    leave={leave}
                  />
                )}
              </Reveal>
            </ScrollView>
          )}
        </View>
      </View>
      {!!modal && (
        <View
          style={[StyleSheet.absoluteFill, { justifyContent: 'flex-end' }]}
          accessibilityViewIsModal
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.common.close}
            onPress={dismiss}
            style={[StyleSheet.absoluteFill, { backgroundColor: '#13111c66' }]}
          />
          <View
            style={{
              backgroundColor: p.paper,
              maxHeight: '78%',
              padding: 18,
              paddingBottom: insets.bottom + 12,
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
            }}
          >
            {adding ? (
              <Sources slot={adding} studio={studio} flow={flow} />
            ) : isPhotoPanel(panel) ? (
              <PhotoMenu
                flow={flow}
                studio={studio}
                dismiss={dismiss}
                album={panel === 'album'}
                onAlbum={() => setPanel('album')}
                onMore={() => setPanel('menu')}
              />
            ) : panel === 'saved' ? (
              <SavedFittings flow={flow} studio={studio} onBack={dismiss} />
            ) : (
              <MoreOptions
                flow={flow}
                studio={studio}
                onBack={dismiss}
                onSaved={() => setPanel('saved')}
              />
            )}
          </View>
        </View>
      )}
    </View>
  );
}

/** The confirmation and, if it came from Hoy, a way to leave it for later. */
function Confirmation({
  flow,
  onSkip,
}: {
  flow: StudioProps;
  onSkip: () => void;
}) {
  const c = useCopy().tryOn;
  return (
    <>
      {flow.confirmation}
      {flow.direct && <Link label={c.notNow} onPress={onSkip} />}
    </>
  );
}

function leaveConfirmation(flow: StudioProps, leave: () => void) {
  if (flow.direct) leave();
  else flow.onEdit();
}

function isPhotoPanel(panel?: string) {
  return panel === 'photo' || panel === 'album';
}
const headerButton = {
  height: 44,
  width: 44,
  alignItems: 'center',
  justifyContent: 'center',
} as const;
function MenuButton({
  closet,
  show,
}: {
  closet: boolean;
  show: (value: 'menu' | 'photo') => void;
}) {
  const c = useCopy().tryOn;
  const { palette: p } = useUI();
  return closet ? (
    <Link icon="⋯" label={c.more} onPress={() => show('menu')} />
  ) : (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={c.myPhoto}
      style={headerButton}
      onPress={() => show('photo')}
    >
      <WardrobeIcon name="camera" color={p.ink} size={22} />
    </Pressable>
  );
}
function sceneTitle(c: Copy['tryOn'], flow: StudioProps, studio: Studio) {
  if (flow.session.stage === 'generating') return c.mirror;
  if (flow.confirmation) return c.tryHere;
  if (studio.comparing) return c.compare;
  return studio.closet ? c.continueLook : c.mirror;
}
