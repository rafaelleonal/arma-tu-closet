import React, { useRef, useState } from 'react';
import { View, type ScrollViewInstance } from 'react-native';
import type { LocalData } from '../storage/local';
import type { UpdateData } from '../hooks/useLocalData';
import { ThemeRow } from '../components/AppearanceSettings';
import { AppSettings } from '../components/settings/AppSettings';
import { DataSettings } from '../components/settings/DataSettings';
import { Row, RowGroup } from '../components/settings/rows';
import { Sheet, SHEET_BLEED } from '../components/Sheet';
import { useCopy } from '../i18n';

/** How the app looks and behaves, apart from the person's style: opened from Mi estilo. */
export function SettingsSheet({
  data,
  update,
  onPersonalize,
  onClose,
}: {
  data: LocalData;
  update: UpdateData;
  /** Goes through the first steps again; garments, photos, saved outfits and history stay. */
  onPersonalize: () => void;
  onClose: () => void;
}) {
  const t = useCopy().settings;
  const [inData, setInData] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);
  const show = (next: boolean) => {
    setInData(next);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };
  return (
    <Sheet
      title={inData ? t.dataTitle : t.title}
      scrollRef={scroll}
      onBack={inData ? () => show(false) : undefined}
      onClose={onClose}
    >
      {inData ? (
        <DataSettings data={data} />
      ) : (
        <View style={{ gap: 16 }}>
          <ThemeRow
            small
            bleed={SHEET_BLEED}
            value={data.appearance}
            onChange={(appearance) =>
              update((current) => ({ ...current, appearance }))
            }
          />
          <AppSettings data={data} update={update} />
          <RowGroup>
            <Row title={t.dataTitle} onPress={() => show(true)} />
            <Row title={t.personalize} onPress={onPersonalize} />
          </RowGroup>
        </View>
      )}
    </Sheet>
  );
}
