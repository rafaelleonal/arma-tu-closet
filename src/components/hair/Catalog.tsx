import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import {
  hairCatalog,
  hairIds,
  recommendHair,
  targetIdeas,
  type HairId,
} from '../../domain/hair';
import { useCopy } from '../../i18n';
import type { HairFlow } from '../../hooks/useHairFlow';
import { useTheme } from '../../theme/ThemeProvider';
import { Action, Caption, Option } from './Controls';
import { QuietLink } from '../try-on/Mirror';
import { Companion } from './Companion';
import { Preferences } from './CatalogPreferences';

import { Portrait } from './CatalogPortrait';
export function CatalogTile({
  id,
  onPress,
}: {
  id: HairId;
  onPress: () => void;
}) {
  const c = useCopy().hair.catalog;
  const { palette: p } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={c.entries[id].name}
      onPress={onPress}
      style={{
        flex: 1,
        minWidth: 120,
        minHeight: 44,
        alignItems: 'center',
        gap: 7,
        padding: 6,
      }}
    >
      <Portrait id={id} size={110} />
      <Text style={{ color: p.ink, textAlign: 'center', fontWeight: '600' }}>
        {c.entries[id].name}
      </Text>
    </Pressable>
  );
}
export function Title({ text }: { text: string }) {
  const { palette: p } = useTheme();
  return (
    <Text
      accessibilityRole="header"
      style={{
        color: p.ink,
        fontWeight: '700',
        fontSize: 28,
        textAlign: 'center',
      }}
    >
      {text}
    </Text>
  );
}
function Idea({ id, flow }: { id: HairId; flow: HairFlow }) {
  const c = useCopy().hair.catalog;
  const { palette: p } = useTheme();
  const entry = c.entries[id];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={entry.name}
      onPress={() => flow.show(id)}
      style={{
        minHeight: 44,
        flexDirection: 'row',
        gap: 12,
        padding: 12,
        borderRadius: 22,
        backgroundColor: p.wash,
      }}
    >
      <Portrait id={id} size={90} />
      <View style={{ flex: 1, gap: 7 }}>
        <Text style={{ color: p.ink, fontWeight: '700' }}>{entry.name}</Text>
        <Text style={{ color: p.ink }}>{entry.effect}</Text>
        <Text style={{ color: p.ink }}>
          {c.effort} {effortLabel(c, id)} ›
        </Text>
      </View>
    </Pressable>
  );
}
function effortLabel(
  c: ReturnType<typeof useCopy>['hair']['catalog'],
  id: HairId,
) {
  return { low: c.low, medium: c.mediumEffort, high: c.high }[
    hairCatalog[id].effort
  ];
}
function Ideas({ flow }: { flow: HairFlow }) {
  const c = useCopy().hair.catalog;
  const ids = recommendHair(flow.preferences, flow.target, flow.exampleId);
  const target = targetIdeas(flow.target);
  const unspecified =
    flow.preferences.length === 'any' &&
    flow.preferences.texture === 'any' &&
    flow.preferences.time === 'any';
  let note =
    flow.preferences.mode === 'style'
      ? c.styleNote
      : unspecified
        ? c.generalNote
        : c.preferencesNote;
  if (flow.target && flow.preferences.mode === 'cut')
    note =
      ids[0] === target[0]
        ? c[flow.target]
        : target.includes(ids[0])
          ? c.guideMatch
          : c.guideFallback;
  return (
    <>
      <Title text={ids.length === 2 ? c.two : ids.length ? c.one : c.empty} />
      {ids.map((id) => (
        <Idea key={id} id={id} flow={flow} />
      ))}
      <Companion
        text={ids.length ? note : c.emptyHint}
        mood={ids.length ? 'happy' : 'reading'}
      />
      {flow.preferences.texture === 'any' && <Caption>{c.unknownNote}</Caption>}
      <QuietLink label={c.edit} onPress={flow.editPreferences} />
      <QuietLink label={c.explore} onPress={() => flow.go('catalog')} />
    </>
  );
}
function Detail({ flow, width }: { flow: HairFlow; width: number }) {
  const c = useCopy().hair.catalog;
  const id = flow.selected;
  const entry = c.entries[id];
  const saved = flow.library.ideas?.includes(id);
  const mode = hairCatalog[id].mode;
  return (
    <>
      <Title text={entry.name} />
      <View style={{ alignItems: 'center' }}>
        <Portrait id={id} size={Math.min(width, 300)} />
      </View>
      <Caption>{c.synthetic}</Caption>
      <Caption strong>
        {c.effort} {effortLabel(c, id)}
      </Caption>
      <Caption>
        {entry.effect} {entry.detail}
      </Caption>
      <Caption strong>
        {mode === 'cut' || id === 'M12' ? c.askCut : c.askStyle}
      </Caption>
      <Caption>{entry.ask}</Caption>
      <Caption>{entry.maintain}</Caption>
      {!flow.fromLibrary &&
        mode === 'cut' &&
        targetIdeas(flow.target).includes(id) && (
          <QuietLink label={c.consult} onPress={() => flow.go('guideCard')} />
        )}
      {saved ? (
        <>
          <Action
            label={c.saved}
            onPress={() => flow.go('library')}
            disabled={!flow.library.ideas || flow.library.saving}
          />
          <QuietLink
            label={c.remove}
            onPress={() => flow.removeIdea(id)}
            disabled={!flow.library.ideas || flow.library.saving}
          />
        </>
      ) : (
        <Action
          label={flow.library.error === 'failed' ? c.retry : c.save}
          onPress={() => flow.saveIdea(id)}
          disabled={!flow.library.ideas || flow.library.saving}
        />
      )}
      <Caption>{c.privacy}</Caption>
    </>
  );
}
function Collection({ flow }: { flow: HairFlow }) {
  const c = useCopy().hair.catalog;
  const [mode, setMode] = useState<'all' | 'cut' | 'style'>('all');
  return (
    <>
      <Title text={c.allTitle} />
      <Caption>{c.allSubtitle}</Caption>
      <View style={{ flexDirection: 'row', gap: 5 }}>
        {(['all', 'cut', 'style'] as const).map((value) => (
          <Option
            key={value}
            label={{ all: c.all, cut: c.cuts, style: c.stylesLabel }[value]}
            selected={mode === value}
            onPress={() => setMode(value)}
            segment
          />
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {hairIds
          .filter((id) => mode === 'all' || hairCatalog[id].mode === mode)
          .map((id) => (
            <View key={id} style={{ width: '50%' }}>
              <CatalogTile id={id} onPress={() => flow.show(id)} />
            </View>
          ))}
      </View>
    </>
  );
}
export function Catalog({
  flow,
  width,
  preview,
  guide,
}: {
  flow: HairFlow;
  width: number;
  preview: React.ReactNode;
  guide: React.ReactNode;
}) {
  const c = useCopy().hair.catalog;
  switch (flow.stage) {
    case 'prefs':
      return <Preferences flow={flow} preview={preview} />;
    case 'ideas':
      return <Ideas flow={flow} />;
    case 'catalog':
      return <Collection flow={flow} />;
    case 'detail':
      return <Detail flow={flow} width={width} />;
    case 'guideCard':
      return (
        <>
          <Title text={c.guideTitle} />
          {guide}
          <Companion text={c.guideNote} mood="happy" />
          <Idea id={flow.selected} flow={flow} />
          <Action label={c.backIdea} onPress={flow.back} />
        </>
      );
    default:
      return null;
  }
}
