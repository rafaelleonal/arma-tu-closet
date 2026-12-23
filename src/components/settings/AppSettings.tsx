import React from 'react';
import { Platform, View } from 'react-native';
import type { LanguageId, LocalData } from '../../storage/local';
import type { UpdateData } from '../../hooks/useLocalData';
import { LANGUAGES, useCopy } from '../../i18n';
import { ChristmasSettings } from '../christmas/ChristmasSettings';
import { Chip, useUI } from '../ui';
import { ExpandRow, RowGroup, ToggleRow } from './rows';

const ROTATION_DAYS = [0, 3, 7, 14];
/** Each language is named in itself, so it can be found whatever the app is speaking. */
const LANGUAGE_NAMES: Record<LanguageId, string> = {
  es: 'Español',
  en: 'English',
};

/** How the app speaks, looks and moves. Every change is saved as it is touched. */
export function AppSettings({
  data,
  update,
}: {
  data: LocalData;
  update: UpdateData;
}) {
  const t = useCopy();
  const look = data.appearance;
  const { rotationDays } = data.preferences;
  const setLook = (next: Partial<LocalData['appearance']>) =>
    update((current) => ({
      ...current,
      appearance: { ...current.appearance, ...next },
    }));
  return (
    <RowGroup>
      <ChoiceRow
        title={t.settings.language}
        value={look.language}
        options={[
          { id: undefined, label: t.settings.languageAuto },
          ...LANGUAGES.map((id) => ({ id, label: LANGUAGE_NAMES[id] })),
        ]}
        onChange={(language) => setLook({ language })}
      />
      <ChoiceRow
        title={t.settings.rotation}
        value={rotationDays}
        detail={rotationDays ? t.settings.after(rotationDays) : undefined}
        options={ROTATION_DAYS.map((id) => ({
          id,
          label: id ? t.settings.days(id) : t.settings.noWait,
        }))}
        onChange={(days) =>
          update((current) => ({
            ...current,
            preferences: { ...current.preferences, rotationDays: days },
          }))
        }
      />
      <ChoiceRow
        title={t.appearance.layout}
        value={look.outfitLayout}
        options={[
          { id: 'editorial', label: t.appearance.wide },
          { id: 'compact', label: t.appearance.compact },
        ]}
        onChange={(outfitLayout) => setLook({ outfitLayout })}
      />
      <ToggleRow
        title={t.appearance.reasons}
        label={t.appearance.reasonsToggle}
        value={look.showReasons}
        onChange={(showReasons) => setLook({ showReasons })}
      />
      {Platform.OS !== 'web' && (
        <ToggleRow
          title={t.appearance.haptics}
          value={look.hapticsEnabled !== false}
          onChange={(hapticsEnabled) => setLook({ hapticsEnabled })}
        />
      )}
      <ExpandRow
        title={t.christmas.name}
        value={
          look.christmasEnabled === false ? t.christmas.off : t.christmas.on
        }
      >
        {() => (
          <ChristmasSettings
            value={look}
            onChange={(appearance) =>
              update((current) => ({ ...current, appearance }))
            }
          />
        )}
      </ExpandRow>
    </RowGroup>
  );
}

function ChoiceRow<T extends string | number | undefined>({
  title,
  value,
  detail,
  options,
  onChange,
}: {
  title: string;
  value: T;
  /** A longer way to say the choice than its chip. */
  detail?: string;
  options: { id: T; label: string }[];
  onChange: (id: T) => void;
}) {
  const { s } = useUI();
  return (
    <ExpandRow
      title={title}
      value={detail ?? options.find(({ id }) => id === value)?.label}
    >
      {(close) => (
        <View style={s.wrap}>
          {options.map(({ id, label }) => (
            <Chip
              key={label}
              label={label}
              selected={id === value}
              onPress={() => {
                close();
                onChange(id);
              }}
            />
          ))}
        </View>
      )}
    </ExpandRow>
  );
}
