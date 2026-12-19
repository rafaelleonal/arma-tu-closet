import React from 'react';
import { View, Text } from 'react-native';
import { useCopy, type Copy } from '../../i18n';
import type { Studio, StudioProps } from './PickStage';
import { outfitOf } from './intent';
import { photoProblemText } from './PhotoStage';
import { pendingGarments } from './session';
import { StudioRows } from './StudioRows';
import { Link, Primary } from './StudioControls';
import { useUI } from '../ui';
function review(flow: StudioProps, studio: Studio, c: Copy['tryOn']) {
  const { session } = flow;
  const pending = pendingGarments(session).length;
  const missing = studio.looks.filter(
    (g) => session.variants[g.key]?.status !== 'ready',
  );
  const ready = studio.editing ?? studio.looks[0];
  if (pending) return { label: c.pendingOption, disabled: true };
  if (!ready) return { label: c.choosePart, disabled: true };
  if (!missing.length)
    return {
      label: c.seeMirror,
      onPress: () => studio.show(ready),
    };
  if (flow.offline) return { label: c.localOnly, disabled: true };
  const failed = missing.some(
    (g) => session.variants[g.key]?.status === 'failed',
  );
  const label = failed
    ? c.retryOption
    : flow.simulated
      ? c.simulatedSend
      : missing.length > 1
        ? c.review(missing.length)
        : c.tryHere;
  return { label, onPress: () => flow.onLooks(studio.looks) };
}
export function Builder({
  flow,
  studio,
}: {
  flow: StudioProps;
  studio: Studio;
}) {
  const { palette: p } = useUI();
  const t = useCopy();
  const { options } = studio;
  const action = review(flow, studio, t.tryOn);
  const error = photoProblemText(t, flow.problem);
  const hint =
    error ||
    studio.notice ||
    (flow.intent?.items.some((i) => !i.photoUri || i.category === 'accessory')
      ? t.tryOn.missingPhotos
      : '');
  const pieces = studio.pieces;
  return (
    <>
      {options.count > 1 && (
        <View style={{ flexDirection: 'row', justifyContent: 'center' }}>
          {Array.from({ length: options.count }, (_, i) => (
            <Link
              key={i}
              selected={options.active === i}
              label={t.tryOn.option(i + 1)}
              onPress={() => options.onSelect(i)}
            />
          ))}
        </View>
      )}
      <View>
        <StudioRows
          session={flow.session}
          draft={studio.draft}
          onChoose={studio.choose}
          onOpen={studio.setAdding}
        />
      </View>
      {!!hint && (
        <Text
          accessibilityLiveRegion="polite"
          style={{
            fontSize: 13,
            textAlign: 'center',
            color: p.muted,
            marginVertical: 9,
          }}
        >
          {hint}
        </Text>
      )}
      <View>
        <Primary
          label={action.label}
          disabled={action.disabled}
          onPress={action.onPress ?? (() => {})}
        />
      </View>
      {flow.onToday && Array.isArray(pieces) ? (
        <Link
          label={t.tryOn.showToday}
          onPress={() => flow.onToday?.(outfitOf(pieces), true)}
        />
      ) : null}
    </>
  );
}
