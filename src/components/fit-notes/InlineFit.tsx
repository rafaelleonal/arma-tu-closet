import React, { useRef, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { canReadLabel } from '../../ai/labelReader';
import type { GarmentLabel } from '../../domain/garmentLabel';
import { useI18n, useCopy } from '../../i18n';
import { inlineFit as es } from '../../i18n/inlineFit.es';
import { inlineFit as en } from '../../i18n/inlineFit.en';
import { FIT_NOTE_LIMITS, type FitNote } from '../../storage/fitNotes';
import { Button, useUI } from '../ui';
import { Action, FitQuestion } from './FitPieces';
import { useInlineFit } from './useInlineFit';
import type { FitSetup } from './FitScope';
import { InlineItem, InlineSize } from './InlineFitPieces';
import { Sheet } from '../Sheet';
import { Navigation } from '../purchase/PurchaseNavigation';

type Props = {
  setup: FitSetup;
  name: string;
  photo?: string;
  info: GarmentLabel;
  options?: string[];
  onDone: (note: FitNote) => void;
  prior?: FitNote;
  onCancel: () => void;
  onBusyChange?: (busy: boolean) => void;
};

export function InlineFitSheet(props: Props) {
  const c = useI18n().language === 'en' ? en : es;
  const lock = useRef(false);
  const exit = () => {
    if (!lock.current) props.onCancel();
  };
  return (
    <Sheet
      title={c.title}
      hideHeader
      onClose={exit}
      pinned={<Navigation title={c.title} onClose={exit} back={exit} />}
    >
      <InlineFit
        {...props}
        onBusyChange={(busy) => {
          lock.current = busy;
          props.onBusyChange?.(busy);
        }}
      />
    </Sheet>
  );
}

export function InlineFit({
  setup,
  name,
  photo,
  info,
  options = [],
  onDone,
  prior,
  onBusyChange,
}: Props) {
  const c = useI18n().language === 'en' ? en : es;
  const purchase = useCopy().purchase;
  const { palette: p, s } = useUI();
  const flow = useInlineFit(
    setup,
    name,
    info,
    options,
    onDone,
    c,
    onBusyChange,
    prior,
  );
  const {
    label,
    writing,
    setWriting,
    busy,
    error,
    image,
    sizeChoices,
    change,
  } = flow;
  const [edit, setEdit] = useState(false);
  const available = readerAvailable(setup, flow.directSize);
  return (
    <View testID="inline-fit-flow" style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <InlineItem
            name={name}
            photo={photo}
            brand={label.brand}
            reference={label.model}
            composition={label.composition}
          />
        </View>
        {!image.uri && (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: edit }}
            onPress={() => setEdit(!edit)}
            style={{ minHeight: 44, justifyContent: 'center' }}
          >
            <Text style={{ fontSize: 15, color: p.rust }}>
              {edit ? c.done : c.details}
            </Text>
          </Pressable>
        )}
      </View>

      <View pointerEvents={busy ? 'none' : 'auto'} style={{ gap: 10 }}>
        {!!image.uri && (
          <Text accessibilityLiveRegion="polite" style={s.subtitle}>
            {c.reading}
          </Text>
        )}
        <>
          {edit && <Details flow={flow} c={c} />}
          {available && (
            <View>
              <Action
                label={c.label}
                icon="camera"
                disabled={busy || image.busy}
                onPress={() => void image.pick('camera')}
              />
              <Text style={s.subtitle}>
                {setup.preview ? c.preview : c.local}
              </Text>
            </View>
          )}
          {flow.directSize ? (
            <Action
              label={c.correctSize}
              onPress={() => flow.setDirectSize(false)}
            />
          ) : (
            <InlineSize
              title={c.size}
              other={c.other}
              options={sizeChoices}
              size={label.size}
              writing={writing}
              onOther={() => setWriting(true)}
              onChange={(size) => change({ ...label, size })}
              onPick={(size) => {
                setWriting(false);
                change({ ...label, size });
              }}
            />
          )}

          {/* Said here too: without a size there is no save section to say it. */}
          {!!flow.hint && (
            <Text accessibilityLiveRegion="polite" style={s.subtitle}>
              {flow.hint}
            </Text>
          )}
          <RememberFit flow={flow} c={c} />
        </>
      </View>
      {!!image.error && (
        <Text accessibilityRole="alert" style={s.subtitle}>
          {purchase[image.error]}
        </Text>
      )}
      {!!error && (
        <Text accessibilityRole="alert" style={s.subtitle}>
          {error}
        </Text>
      )}
    </View>
  );
}

type PartProps = { flow: ReturnType<typeof useInlineFit>; c: typeof en };
function Details({ flow, c }: PartProps) {
  const { palette: p } = useUI();
  return (
    <View style={{ gap: 8 }}>
      {(['brand', 'model', 'composition'] as const).map((key) => (
        <View key={key} style={{ gap: 4 }}>
          <Text style={{ fontSize: 14, color: p.muted }}>{c[key]}</Text>
          <TextInput
            accessibilityLabel={c[key]}
            value={flow.label[key]}
            maxLength={FIT_NOTE_LIMITS[key]}
            autoCorrect={false}
            editable={!flow.busy}
            onChangeText={(value) =>
              flow.change({ ...flow.label, [key]: value })
            }
            style={{
              color: p.ink,
              backgroundColor: p.wash,
              paddingHorizontal: 14,
              paddingVertical: 10,
              borderRadius: 13,
              minHeight: 46,
              fontSize: 16,
            }}
          />
        </View>
      ))}
    </View>
  );
}
function InlineSave({ flow, c }: PartProps) {
  const { duplicate, busy, image, label, fit, save } = flow;
  const { s } = useUI();
  const labelSave = flow.editing ? c.saveEdit : c.save;
  return (
    <>
      {duplicate && (
        <Text accessibilityLiveRegion="polite" style={s.subtitle}>
          {c.duplicate}
        </Text>
      )}
      <Button
        label={
          image.uri
            ? c.reading
            : busy
              ? c.saving
              : duplicate
                ? c.update
                : labelSave
        }
        disabled={busy || image.busy || !label.size.trim() || !fit}
        onPress={() => void save()}
      />
      {duplicate && (
        <Button
          secondary
          label={c.another}
          disabled={busy || !fit}
          onPress={() => void save(true)}
        />
      )}
    </>
  );
}

function readerAvailable(setup: FitSetup, direct: boolean) {
  return !direct && (!!setup.reader || canReadLabel());
}

function RememberFit({ flow, c }: PartProps) {
  const { label, fit, setFit, setError } = flow;
  if (!label.size.trim()) return null;
  return (
    <>
      <FitQuestion
        title={
          flow.directSize ? c.howSize.replace('{size}', label.size) : undefined
        }
        fit={fit}
        onChange={(value) => {
          setFit(value);
          setError('');
        }}
      />
      <InlineSave flow={flow} c={c} />
    </>
  );
}
