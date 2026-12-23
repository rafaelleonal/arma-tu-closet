import React from 'react';
import { Pressable, Text, View } from 'react-native';
import type { FitSetup } from './FitScope';
import { ClosetChoices } from './ClosetChoices';
import { Sheet } from '../Sheet';
import { Button, useUI } from '../ui';
import { Navigation } from '../purchase/PurchaseNavigation';
import { useFitCopy } from './useFitCopy';
import { useFitNotes, type Flow } from './useFitNotes';
import { FitQuestion, Summary, Action } from './FitPieces';
import { LabelEditor } from './LabelEditor';
import { InlineFitSheet } from './InlineFit';
import { LabelSource } from './LabelSource';

type Props = { setup: FitSetup; close: () => void };
export function FitSheet({ setup, close }: Props) {
  const flow = useFitNotes(setup.store, close);
  const c = useFitCopy();
  const { s } = useUI();
  const { stage, busy, receipt, error } = flow;
  const title = {
    loading: c.title,
    failed: c.title,
    list: c.title,
    add: c.title,
    closet: c.owned,
    inline: c.review,
    edit: flow.compact ? c.review : c.edit,
    review: c.review,
    forget: c.confirmForget,
  }[stage];
  const hasBack =
    !['loading', 'failed', 'list'].includes(stage) && stage !== 'inline';
  if (flow.chosen)
    return (
      <InlineFitSheet
        setup={setup}
        name={flow.chosen.name}
        photo={flow.chosen.cutoutUri || flow.chosen.photoUri}
        info={{ brand: '', model: flow.chosen.name, size: '', composition: '' }}
        onDone={flow.refresh}
        onCancel={flow.cancelChosen}
      />
    );
  return (
    <Sheet
      hideHeader
      title={title}
      onClose={flow.exit}
      pinned={
        <Navigation
          title={title}
          onClose={flow.exit}
          back={hasBack ? flow.back : undefined}
        />
      }
      footer={
        ['edit', 'review', 'forget', 'list'].includes(stage) ? (
          <Footer flow={flow} />
        ) : undefined
      }
    >
      <View
        key={stage}
        testID="fit-notes-02-flow"
        style={{ gap: 12 }}
        pointerEvents={busy ? 'none' : 'auto'}
      >
        {receipt && (
          <Text accessibilityLiveRegion="polite" style={s.subtitle}>
            {c[receipt]}
          </Text>
        )}
        {error && (
          <Text accessibilityRole="alert" style={s.subtitle}>
            {stage === 'failed' && error === 'storage'
              ? c.unavailable
              : c.errors[error]}
          </Text>
        )}
        <Content flow={flow} setup={setup} />
      </View>
    </Sheet>
  );
}
function Content({ flow, setup }: { setup: FitSetup; flow: Flow }) {
  const { preview } = setup;
  const c = useFitCopy();
  const { palette: p, s } = useUI();
  const { draft, notes, stage } = flow;
  switch (stage) {
    case 'loading':
      return <Text style={s.subtitle}>{c.loading}</Text>;
    case 'failed':
      return <Button label={c.retry} onPress={flow.retry} />;
    case 'list':
      return (
        <View>
          {notes.map((note) => (
            <Pressable
              key={note.id}
              accessibilityRole="button"
              onPress={() => flow.open(note)}
              style={({ pressed }) => ({
                borderBottomColor: p.line,
                borderBottomWidth: 1,
                paddingVertical: 6,
                opacity: pressed ? 0.62 : 1,
              })}
            >
              <Summary label={note} fit={note.fit} />
            </Pressable>
          ))}
          <Text style={[s.subtitle, { marginTop: 12 }]}>
            {preview ? c.preview : c.local}
          </Text>
        </View>
      );
    case 'add':
      return (
        <LabelSource
          setup={setup}
          first={!notes.length}
          onCloset={
            setup.items.some((item) => !item.isDemo)
              ? () => flow.go('closet')
              : undefined
          }
          onRead={flow.read}
          onManual={flow.manual}
        />
      );
    case 'closet':
      return <ClosetChoices items={setup.items} onPick={flow.choose} />;
    case 'inline':
      return null;
    case 'edit':
      return (
        <LabelEditor
          compact={flow.compact}
          options={draft.options}
          value={draft.label}
          change={flow.change}
        />
      );
    case 'forget':
      return <Summary label={draft.label} />;
    case 'review':
      return (
        <View style={{ gap: 6 }}>
          <Summary label={draft.label} />
          <Action label={c.edit} onPress={flow.editing} />
          <View style={{ height: 1, backgroundColor: p.line }} />
          <FitQuestion fit={draft.fit} onChange={flow.select} />
          {draft.id ? (
            <Action label={c.forget} onPress={() => flow.go('forget')} />
          ) : (
            <Text style={s.subtitle}>{preview ? c.preview : c.device}</Text>
          )}
        </View>
      );
  }
}
function Footer({ flow }: { flow: Flow }) {
  const c = useFitCopy();
  const { stage, draft, busy, error } = flow;
  if (stage === 'edit')
    return (
      <Button
        label={c.next}
        disabled={!draft.label.model.trim() || !draft.label.size.trim()}
        onPress={flow.review}
      />
    );
  if (stage === 'list')
    return <Button label={c.addOther} onPress={flow.addOther} />;
  if (stage === 'forget')
    return (
      <View>
        <Button disabled={busy} label={c.keep} onPress={flow.back} />
        <Action
          disabled={busy}
          label={c.remove}
          onPress={() => void flow.write(true)}
        />
      </View>
    );
  const label = draft.id ? c.saveEdit : c.save;
  // Trying again would fail the same way. The person knows if it is a different piece.
  const another = error === 'duplicate';
  return (
    <Button
      disabled={busy || !draft.fit}
      label={busy ? c.busy : another ? c.another : label}
      onPress={() => void flow.write(false, another)}
    />
  );
}
