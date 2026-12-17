import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Image,
  PanResponder,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useCopy } from '../../i18n';
import { cropSessionPhoto } from '../../storage/cropSessionPhoto';
import { discardSessionPhotos } from '../../storage/sessionPhotos';
import { Button, useUI } from '../ui';
import { photoCrop } from './framing';

export function PhotoFraming({
  uri,
  onApply,
  onCancel,
}: {
  uri: string;
  onApply: (uri: string) => void;
  onCancel: () => void;
}) {
  const { palette } = useUI();
  const t = useCopy();
  const copy = t.tryOn;
  const [size, setSize] = useState<{ width: number; height: number }>();
  const [width, setWidth] = useState(280);
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState({ x: 0.5, y: 0.5 });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const active = useRef(true);
  const saving = useRef(false);
  useEffect(() => {
    active.current = true;
    Image.getSize(
      uri,
      (w, h) => {
        if (active.current) setSize({ width: w, height: h });
      },
      () => {
        if (active.current) setError(copy.cropFailed);
      },
    );
    return () => {
      active.current = false;
    };
  }, [uri, copy.cropFailed]);
  const rect = size
    ? photoCrop(size.width, size.height, zoom, center.x, center.y)
    : undefined;
  const frameWidth = size
    ? Math.min(width, (360 * size.width) / size.height)
    : width;
  const ratio = rect ? frameWidth / rect.width : 1;
  const frameHeight = rect ? rect.height * ratio : 300;
  const move = (x: number, y: number) =>
    setCenter((current) => ({
      x: Math.max(0.5 / zoom, Math.min(1 - 0.5 / zoom, current.x + x)),
      y: Math.max(0.5 / zoom, Math.min(1 - 0.5 / zoom, current.y + y)),
    }));
  const pan = useMemo(
    () =>
      framingPan({
        enabled: !busy && zoom > 1 && !!size,
        zoom,
        center,
        width: (size?.width ?? 1) * ratio,
        height: (size?.height ?? 1) * ratio,
        onMove: setCenter,
      }),
    [busy, zoom, center, size, ratio],
  );
  async function apply() {
    if (!rect || saving.current) return;
    saving.current = true;
    setBusy(true);
    setError('');
    try {
      const result = await cropSessionPhoto(uri, rect);
      if (active.current) onApply(result);
      else void discardSessionPhotos([result]);
    } catch {
      if (active.current) setError(copy.cropFailed);
    } finally {
      saving.current = false;
      if (active.current) setBusy(false);
    }
  }
  return (
    <ScrollView
      contentContainerStyle={{
        padding: 20,
        gap: 12,
        backgroundColor: palette.paper,
      }}
    >
      <Text
        accessibilityRole="header"
        style={{ color: palette.ink, fontSize: 24 }}
      >
        {copy.cropPhoto}
      </Text>
      <Text style={{ color: palette.muted }}>{copy.cropHint}</Text>
      <View
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={{ alignItems: 'center' }}
      >
        <View
          {...pan.panHandlers}
          style={{
            width: frameWidth,
            height: frameHeight,
            overflow: 'hidden',
            borderRadius: 14,
            backgroundColor: palette.art,
          }}
        >
          {size && rect ? (
            <Image
              source={{ uri }}
              accessibilityLabel={copy.personLabel}
              style={{
                position: 'absolute',
                width: size.width * ratio,
                height: size.height * ratio,
                left: -rect.originX * ratio,
                top: -rect.originY * ratio,
              }}
            />
          ) : null}
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Button
          secondary
          label={copy.zoomOut}
          disabled={busy || zoom <= 1}
          onPress={() => setZoom(Math.max(1, zoom - 0.25))}
          style={{ flex: 1 }}
        />
        <Button
          secondary
          label={copy.zoomIn}
          disabled={busy || zoom >= 4}
          onPress={() => setZoom(Math.min(4, zoom + 0.25))}
          style={{ flex: 1 }}
        />
      </View>
      <FramingArrows disabled={busy || zoom === 1} onMove={move} />
      {error ? (
        <Text accessibilityRole="alert" style={{ color: palette.rust }}>
          {error}
        </Text>
      ) : null}
      <Button
        label={copy.cropApply}
        disabled={!rect || busy}
        onPress={() => void apply()}
      />
      <Button
        secondary
        label={copy.cropReset}
        disabled={busy}
        onPress={() => {
          setZoom(1);
          setCenter({ x: 0.5, y: 0.5 });
        }}
      />
      <Button
        secondary
        label={copy.cropCancel}
        disabled={busy}
        onPress={onCancel}
      />
    </ScrollView>
  );
}

/** Dragging moves the framing; the gesture's start is kept here, outside rendering. */
function framingPan(options: {
  enabled: boolean;
  zoom: number;
  center: { x: number; y: number };
  width: number;
  height: number;
  onMove: (center: { x: number; y: number }) => void;
}) {
  const { enabled, zoom, width, height, onMove } = options;
  const clamp = (value: number) =>
    Math.max(0.5 / zoom, Math.min(1 - 0.5 / zoom, value));
  let start = options.center;
  return PanResponder.create({
    onStartShouldSetPanResponder: () => enabled,
    onPanResponderGrant: () => {
      start = options.center;
    },
    onPanResponderMove: (_, gesture) => {
      if (!enabled) return;
      onMove({
        x: clamp(start.x - gesture.dx / width),
        y: clamp(start.y - gesture.dy / height),
      });
    },
  });
}

/** Buttons for moving the framing without a drag gesture. */
function FramingArrows({
  disabled,
  onMove,
}: {
  disabled: boolean;
  onMove: (x: number, y: number) => void;
}) {
  const { palette } = useUI();
  const copy = useCopy().tryOn;
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 12 }}>
      {[
        { label: copy.moveLeft, icon: '←', x: -0.04, y: 0 },
        { label: copy.moveUp, icon: '↑', x: 0, y: -0.04 },
        { label: copy.moveDown, icon: '↓', x: 0, y: 0.04 },
        { label: copy.moveRight, icon: '→', x: 0.04, y: 0 },
      ].map((item) => (
        <Pressable
          key={item.icon}
          accessibilityRole="button"
          accessibilityLabel={item.label}
          disabled={disabled}
          accessibilityState={{ disabled }}
          onPress={() => onMove(item.x, item.y)}
          style={{
            minWidth: 48,
            minHeight: 48,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: palette.white,
            borderRadius: 12,
          }}
        >
          <Text style={{ color: palette.ink, fontSize: 22 }}>{item.icon}</Text>
        </Pressable>
      ))}
    </View>
  );
}
