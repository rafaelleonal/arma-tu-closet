import React, { useEffect, useRef, useState } from 'react';
import { Image, Text, View } from 'react-native';
import { canReadLabel, readLabel } from '../../ai/labelReader';
import { purchaseReading } from '../../domain/purchaseReading';
import { GARMENT_LABEL_LIMITS } from '../../domain/garmentLabel';
import {
  parseGarmentLabel,
  printedSizes,
  type GarmentLabel,
} from '../../domain/garmentLabel';
import { usePurchasePhoto } from '../../hooks/usePurchasePhoto';
import { useCopy } from '../../i18n';
import { Button, useUI } from '../ui';
import { Action } from './FitPieces';
import { useFitCopy } from './useFitCopy';
import type { FitSetup } from './FitScope';

type Props = {
  setup: FitSetup;
  /** Nothing saved yet: says what the sizes are for. */
  first: boolean;
  /** Only with clothes of the person's own to choose from. */
  onCloset?: () => void;
  onRead: (label: GarmentLabel, options: string[]) => void;
  onManual: () => void;
};

async function extract(
  reader: (uri: string) => Promise<string[]>,
  uri: string,
  source: 'camera' | 'library',
) {
  const rows = await reader(uri);
  const data = parseGarmentLabel(rows);
  const title = purchaseReading(rows).name;
  if (title && data.model.toLowerCase() !== title.toLowerCase())
    data.model = [title, data.model]
      .filter(Boolean)
      .join(' · ')
      .slice(0, GARMENT_LABEL_LIMITS.model);
  else if (title) data.model = title;
  if (source === 'library') data.size = '';
  return data.brand || data.model || data.size || data.composition
    ? { data, options: printedSizes(rows) }
    : undefined;
}

export function LabelSource({
  onRead,
  onManual,
  onCloset,
  first,
  setup,
}: Props) {
  const c = useFitCopy();
  const copy = useCopy().purchase;
  const { palette: p, s } = useUI();
  const photo = usePurchasePhoto(undefined, 'label', setup.picker);
  const [source, setSource] = useState<'camera' | 'library'>('camera');
  const available = !!setup.reader || canReadLabel();
  const { status, setStatus, recognize } = useLabelReading(
    setup,
    onRead,
    source,
    photo.uri,
  );
  const pick = (next: 'camera' | 'library') => {
    setSource(next);
    void photo.pick(next);
  };
  const reading = status === 'reading';
  const disclosure = setup.preview ? c.preview : c.readPrivacy;
  if (photo.uri)
    return (
      <LabelPreview
        uri={photo.uri}
        disclosure={disclosure}
        reading={reading}
        failed={status === 'failed'}
        recognize={recognize}
        onManual={onManual}
        clear={() => {
          photo.clear();
          setStatus('idle');
        }}
      />
    );
  return (
    <View style={{ gap: 16 }}>
      <Text
        accessibilityRole="header"
        style={{
          fontSize: 24,
          lineHeight: 30,
          fontWeight: '600',
          letterSpacing: -0.7,
          color: p.ink,
        }}
      >
        {c.lead}
      </Text>
      {first && <Text style={s.subtitle}>{c.why}</Text>}
      <View style={{ gap: 2 }}>
        {onCloset && (
          <Action
            icon="hanger"
            label={c.owned}
            disabled={photo.busy}
            onPress={onCloset}
          />
        )}
        {available && (
          <>
            <Action
              icon="camera"
              label={c.camera}
              disabled={photo.busy}
              onPress={() => pick('camera')}
            />
            <Action
              icon="photo"
              label={c.gallery}
              disabled={photo.busy}
              onPress={() => pick('library')}
            />
          </>
        )}
        <Action
          icon="next"
          label={c.manual}
          disabled={photo.busy}
          onPress={onManual}
        />
      </View>
      {photo.error && (
        <Text accessibilityRole="alert" style={s.subtitle}>
          {copy[photo.error]}
        </Text>
      )}
      <Text style={s.subtitle}>{available ? disclosure : c.device}</Text>
    </View>
  );
}

function useLabelReading(
  setup: FitSetup,
  onRead: Props['onRead'],
  source: 'camera' | 'library',
  uri?: string,
) {
  const [status, setStatus] = useState<'idle' | 'reading' | 'failed'>('idle');
  const alive = useRef(false);
  const pending = useRef(false);
  const automatic = useRef<string | undefined>(undefined);
  const received = useRef(onRead);
  useEffect(() => {
    received.current = onRead;
  }, [onRead]);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  useEffect(() => {
    if (!uri) {
      automatic.current = undefined;
      return;
    }
    if (automatic.current !== uri) {
      automatic.current = uri;
      void recognize();
    }
  });
  async function recognize() {
    if (pending.current || !uri) return;
    pending.current = true;
    setStatus('reading');
    try {
      const label = await extract(setup.reader ?? readLabel, uri, source);
      if (!alive.current) return;
      if (label) received.current(label.data, label.options);
      else setStatus('failed');
    } catch {
      if (alive.current) setStatus('failed');
    } finally {
      pending.current = false;
    }
  }
  return { status, setStatus, recognize };
}

function LabelPreview({
  uri,
  disclosure,
  reading,
  failed,
  recognize,
  onManual,
  clear,
}: {
  uri: string;
  disclosure: string;
  reading: boolean;
  failed: boolean;
  recognize: () => Promise<void>;
  onManual: () => void;
  clear: () => void;
}) {
  const c = useFitCopy();
  const { s, palette: p } = useUI();
  return (
    <View style={{ gap: 12 }}>
      <Image
        accessible={false}
        source={{ uri }}
        resizeMode="contain"
        style={{ height: 200, borderRadius: 16, backgroundColor: p.wash }}
      />
      <Text accessibilityLiveRegion="polite" style={s.subtitle}>
        {failed ? c.failure : disclosure}
      </Text>
      {reading && (
        <Text accessibilityLiveRegion="polite" style={s.subtitle}>
          {c.reading}
        </Text>
      )}
      {failed && <Button label={c.retry} onPress={() => void recognize()} />}
      <Action disabled={reading} label={c.other} onPress={clear} />
      {failed && <Action label={c.manual} onPress={onManual} />}
    </View>
  );
}
