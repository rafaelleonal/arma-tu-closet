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
import { StyleBoard } from '../components/style/StyleBoard';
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
  const [goalOpen, setGoalOpen] = useState(false);
  const [stylesOpen, setStylesOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [stylistOpen, setStylistOpen] = useState(false);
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
    setGoalOpen(false);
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
        <SettingsButton onPress={() => setSettingsOpen(true)} />
      </View>
      <StyleBoard
        styleIds={data.profile.styleIds}
        targetStyleIds={data.styleGoal?.targetStyleIds ?? []}
        onEditStyles={() => setStylesOpen(true)}
        onEditGoal={() => setGoalOpen(true)}
        look={data.styleGoal?.look}
        onStylist={stylistAvailable ? () => setStylistOpen(true) : undefined}
      />
      <HairEntry />
      {stylistOpen ? (
        <StylistSheet
          data={data}
          context={context}
          update={update}
          actions={actions}
          saveError={saveError}
          onClose={() => setStylistOpen(false)}
        />
      ) : null}
      {stylesOpen ? (
        <StylesSheet
          styleIds={data.profile.styleIds}
          onClose={() => setStylesOpen(false)}
          onSave={(styleIds) => {
            update((current) => ({
              ...current,
              profile: { ...current.profile, styleIds },
            }));
            setStylesOpen(false);
            onNoticeAfterSave(t.notices.stylesSaved);
          }}
        />
      ) : null}
      {goalOpen ? (
        <StyleGoalSheet
          data={data}
          onClose={() => setGoalOpen(false)}
          onSave={saveGoal}
        />
      ) : null}
      <CompanionPicker
        value={data.appearance.companionLook ?? 'classic'}
        onChange={(companionLook) =>
          update((current) => ({
            ...current,
            appearance: { ...current.appearance, companionLook },
          }))
        }
      />
      <SavedShelf outfits={data.savedOutfits} onOpen={onOpenOutfit} />
      <Text style={[s.sectionTitle, { marginTop: 34, marginBottom: 6 }]}>
        {t.style.routine}
      </Text>
      <Text style={{ color: palette.muted, fontSize: 14, marginBottom: 14 }}>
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
      <Text style={[s.sectionTitle, { marginTop: 34, marginBottom: 14 }]}>
        {t.style.colors}
      </Text>
      <ColorPicker
        value={data.preferences}
        mode={colorMode}
        onMode={setColorMode}
        onChange={(colors) => setPreferences(() => colors)}
      />
      {settingsOpen ? (
        <SettingsSheet
          data={data}
          update={update}
          onPersonalize={() => {
            setSettingsOpen(false);
            onPersonalize();
          }}
          onClose={() => setSettingsOpen(false)}
        />
      ) : null}
    </>
  );
}
