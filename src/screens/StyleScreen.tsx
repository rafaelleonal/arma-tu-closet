import { HairEntry } from '../components/hair/Entry';
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import {
  ACTIVITY_IDS,
  toggleActivity,
  type Context,
  type Outfit,
} from '../domain';
import type { LocalData } from '../storage/local';
import type { UpdateData } from '../hooks/useLocalData';
import { useStylistAvailable } from '../hooks/useStylist';
import { ActivityGrid } from '../components/activities/ActivityGrid';
import { ColorPicker, type ColorMode } from '../components/ColorPicker';
import { CompanionPicker } from '../components/style/CompanionPicker';
import { SavedShelf } from '../components/style/SavedShelf';
import { SettingsButton } from '../components/style/SettingsButton';
import { Sheet } from '../components/Sheet';
import { StyleBoard, type Panel } from '../components/style/StyleBoard';
import { StylesSheet } from '../components/style/StylePicker';
import {
  StyleGoalSheet,
  type StyleGoalResult,
} from '../components/style-goal/StyleGoalSheet';
import { useUI } from '../components/ui';
import { useCopy } from '../i18n';
import type { OutfitActions } from './actions';
import { SettingsSheet } from './SettingsSheet';
import { StylistSheet } from './StylistSheet';

type Preferences = LocalData['preferences'];

export function StyleScreen({
  data,
  update,
  context,
  actions,
  saveError,
  onPersonalize,
  onOpenOutfit,
  onNoticeAfterSave,
}: {
  data: LocalData;
  update: UpdateData;
  context: Context;
  actions: OutfitActions;
  saveError: string;
  onPersonalize: () => void;
  onOpenOutfit: (outfit: Outfit) => void;
  onNoticeAfterSave: (message: string) => void;
}) {
  const { palette, s } = useUI();
  const t = useCopy();
  const [panel, open] = useState<Panel>();
  const close = () => open(undefined);
  const stylistAvailable = useStylistAvailable();
  const [colorMode, setColorMode] = useState<ColorMode>('favorite');
  const saveGoal = ({ goal, colors }: StyleGoalResult) => {
    update((current) => ({
      ...current,
      styleGoal: goal,
      preferences: {
        ...current.preferences,
        preferredColors: [
          ...new Set([...current.preferences.preferredColors, ...colors]),
        ],
      },
    }));
    close();
    onNoticeAfterSave(t.notices.goalSaved);
  };
  const setPreferences = (fn: (current: Preferences) => Partial<Preferences>) =>
    update((current) => ({
      ...current,
      preferences: { ...current.preferences, ...fn(current.preferences) },
    }));
  return (
    <>
      {data.profile.name ? (
        <Text style={{ color: palette.muted, fontSize: 12 }}>
          {data.profile.name}
        </Text>
      ) : null}
      <View style={[s.pageHeading, { marginBottom: 16 }]}>
        <Text accessibilityRole="header" style={s.title}>
          {t.style.title}
        </Text>
        <SettingsButton onPress={() => open('settings')} />
      </View>
      <StyleBoard data={data} stylist={stylistAvailable} open={open} />
      <HairEntry />
      {panel === 'stylist' ? (
        <StylistSheet
          data={data}
          context={context}
          update={update}
          actions={actions}
          saveError={saveError}
          onClose={close}
        />
      ) : null}
      {panel === 'styles' ? (
        <StylesSheet
          styleIds={data.profile.styleIds}
          onClose={close}
          onSave={(styleIds) => {
            update((current) => ({
              ...current,
              profile: { ...current.profile, styleIds },
            }));
            close();
            onNoticeAfterSave(t.notices.stylesSaved);
          }}
        />
      ) : null}
      {panel === 'goal' ? (
        <StyleGoalSheet data={data} onClose={close} onSave={saveGoal} />
      ) : null}
      {panel === 'companion' && (
        <Sheet title={t.companion.title} onClose={close}>
          <CompanionPicker
            value={data.appearance.companionLook ?? 'classic'}
            onChange={(companionLook) => {
              close();
              update((current) => ({
                ...current,
                appearance: { ...current.appearance, companionLook },
              }));
            }}
          />
        </Sheet>
      )}
      {panel === 'saved' && (
        <Sheet title={t.saved.title} onClose={close}>
          {data.savedOutfits.length ? (
            <SavedShelf
              outfits={data.savedOutfits}
              onOpen={(outfit) => {
                close();
                onOpenOutfit(outfit);
              }}
            />
          ) : (
            <Text style={s.subtitle}>{t.saved.empty}</Text>
          )}
        </Sheet>
      )}
      {panel === 'routine' && (
        <Sheet title={t.styleBoard.week} onClose={close}>
          <Text
            style={{ color: palette.muted, fontSize: 14, marginBottom: 14 }}
          >
            {t.style.routineHint}
          </Text>
          {/* Only the routine changes: today's plan, garments and history stay as they are. */}
          <ActivityGrid
            compact
            mode="multiple"
            options={ACTIVITY_IDS}
            selected={data.lifestyle?.activities ?? []}
            onToggle={(activity) =>
              update((current) => ({
                ...current,
                lifestyle: {
                  activities: toggleActivity(
                    current.lifestyle?.activities ?? [],
                    activity,
                  ),
                },
              }))
            }
          />
        </Sheet>
      )}
      {panel === 'colors' && (
        <Sheet title={t.styleBoard.colors} onClose={close}>
          <ColorPicker
            value={data.preferences}
            mode={colorMode}
            onMode={setColorMode}
            onChange={(colors) => setPreferences(() => colors)}
          />
        </Sheet>
      )}
      {panel === 'settings' ? (
        <SettingsSheet
          data={data}
          update={update}
          onPersonalize={() => {
            close();
            onPersonalize();
          }}
          onClose={close}
        />
      ) : null}
    </>
  );
}
