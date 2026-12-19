import React from 'react';
import { Pressable, Text, View } from 'react-native';
import type { HairPreferences } from '../../domain/hair';
import type { HairFlow } from '../../hooks/useHairFlow';
import { useCopy } from '../../i18n';
import { useTheme } from '../../theme/ThemeProvider';
import { Action } from './Controls';
import { QuietLink } from '../try-on/Mirror';
import { Companion } from './Companion';
function PreferenceGroup<K extends keyof HairPreferences>({
  label,
  field,
  values,
  flow,
}: {
  label: string;
  field: K;
  values: [HairPreferences[K], string][];
  flow: HairFlow;
}) {
  const { palette: p } = useTheme();
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: p.ink, fontWeight: '600' }}>{label}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {values.map(([value, text]) => (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityState={{ selected: flow.preferences[field] === value }}
            onPress={() =>
              flow.setPreferences((previous) => ({
                ...previous,
                [field]: value,
              }))
            }
            style={{
              minHeight: 44,
              paddingHorizontal: 13,
              paddingVertical: 10,
              borderRadius: 22,
              borderWidth: 1,
              borderColor: flow.preferences[field] === value ? p.rust : p.line,
              backgroundColor:
                flow.preferences[field] === value ? p.rust : 'transparent',
              justifyContent: 'center',
            }}
          >
            <Text
              style={{
                color: flow.preferences[field] === value ? p.onInk : p.ink,
                fontWeight: '600',
              }}
            >
              {text}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
export function Preferences({
  flow,
  preview,
}: {
  flow: HairFlow;
  preview: React.ReactNode;
}) {
  const t = useCopy().hair,
    c = t.catalog;
  const { palette: p } = useTheme();

  const cut = flow.preferences.mode === 'cut';
  return (
    <>
      <Text
        accessibilityRole="header"
        style={{
          color: p.ink,
          fontSize: 28,
          fontWeight: '700',
          textAlign: 'center',
        }}
      >
        {c.prefsTitle}
      </Text>
      {flow.hasPhoto ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View
            style={{
              width: 61,
              height: 61,
              overflow: 'hidden',
              borderRadius: 16,
            }}
          >
            {preview}
          </View>
          <Text style={{ color: p.ink, flex: 1 }}>
            {flow.exampleId ? t.editor.sample : c.photo}
          </Text>
          <QuietLink label={c.adjust} onPress={flow.editPhoto} />
        </View>
      ) : (
        <Companion text={c.intro} mood="look" />
      )}
      <PreferenceGroup
        flow={flow}
        field="mode"
        label={c.want}
        values={[
          ['cut', c.cut],
          ['style', c.style],
        ]}
      />
      <PreferenceGroup
        flow={flow}
        field="length"
        label={cut ? c.length : c.currentLength}
        values={[
          ['short', c.short],
          ['medium', c.medium],
          ['long', c.long],
          ['any', cut ? c.anyLength : c.unknown],
        ]}
      />
      <PreferenceGroup
        flow={flow}
        field="texture"
        label={c.texture}
        values={[
          ['straight', c.straight],
          ['wavy', c.wavy],
          ['curly', c.curly],
          ['coily', c.coily],
          ['any', c.unknown],
        ]}
      />
      <PreferenceGroup
        flow={flow}
        field="time"
        label={c.time}
        values={[
          ['easy', c.easy],
          ['any', c.adapt],
        ]}
      />
      {cut && flow.hasPhoto ? (
        <>
          <Action label={c.guide} onPress={flow.startGuide} />
          <QuietLink label={c.plain} onPress={flow.recommend} />
        </>
      ) : (
        <Action label={cut ? c.ideas : c.styles} onPress={flow.recommend} />
      )}
      {!flow.hasPhoto && (
        <QuietLink
          label={t.welcome.options}
          onPress={() => flow.go('choose')}
        />
      )}
      <QuietLink label={c.explore} onPress={() => flow.go('catalog')} />
    </>
  );
}
