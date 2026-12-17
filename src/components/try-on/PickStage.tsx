import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import type { TryOnPhotoProblem } from '../../hooks/useTryOn';
import { useCopy } from '../../i18n';
import { CATEGORIES, type Category } from '../../domain';
import { Button, Chip, useUI } from '../ui';
import { FloatingButton, Mirror, TrayTitle } from './Mirror';
import { photoProblemText } from './PhotoStage';
import { MAX_SELECTED, type TryOnSession } from './session';
import { GarmentArt, Tile, TileRail } from './Tile';

function mainLabel(copy: ReturnType<typeof useCopy>['tryOn'], count: number) {
  if (!count) return copy.pickFirst;
  return count === 1 ? copy.tryOne : copy.tryBoth;
}

/**
 * The photo takes the screen and the jackets wait in the tray. Up to two are chosen at once,
 * because the question is which of them to wear; nothing is sent from here.
 */
export function PickStage({
  session,
  insets,
  problem,
  picking,
  onToggle,
  onPickGarment,
  onRetake,
  onResetBase,
  onContinue,
  onClose,
}: {
  session: TryOnSession;
  insets: EdgeInsets;
  problem?: TryOnPhotoProblem;
  picking: boolean;
  onToggle: (key: string) => void;
  onPickGarment: (camera: boolean) => void;
  onRetake: () => void;
  onResetBase: () => void;
  onContinue: () => void;
  onClose: () => void;
}) {
  const { palette, s } = useUI();
  const t = useCopy();
  const copy = t.tryOn;
  const [adding, setAdding] = useState(false);
  const [category, setCategory] = useState<Category | 'all'>('all');
  const visible = session.garments.filter(
    (item) => category === 'all' || item.category === category,
  );
  const person = session.personUri;
  const chosen = session.selectedKeys;
  const empty = !session.garments.length;
  const error = photoProblemText(t, problem);
  const pick = (camera: boolean) => {
    setAdding(false);
    onPickGarment(camera);
  };
  return (
    <Mirror
      insets={insets}
      pictures={person ? [person] : []}
      shown={person}
      label={copy.personLabel}
      onClose={onClose}
      action={
        <FloatingButton label={copy.changePhoto} onPress={onRetake}>
          <Svg
            width={20}
            height={20}
            viewBox="0 0 24 24"
            fill="none"
            stroke={palette.ink}
            strokeWidth={2}
            strokeLinejoin="round"
          >
            <Path d="M4 8h3l2-3h6l2 3h3v11H4z" />
            <Circle cx={12} cy={13} r={3.5} />
          </Svg>
        </FloatingButton>
      }
    >
      <TrayTitle
        trailing={
          empty ? null : (
            <Text style={{ fontSize: 13, color: palette.muted }}>
              {copy.pickCount(chosen.length, MAX_SELECTED)}
            </Text>
          )
        }
      >
        {copy.pickTitle}
      </TrayTitle>
      {session.originalUri && session.originalUri !== person ? (
        <View>
          <Text style={{ color: palette.muted }}>{copy.usingResult}</Text>
          <Button
            secondary
            small
            label={copy.resetBase}
            onPress={onResetBase}
          />
        </View>
      ) : null}
      <Text style={{ color: palette.muted, fontSize: 12 }}>
        {copy.compareHint}
      </Text>
      {!empty ? (
        <ScrollView horizontal contentContainerStyle={{ gap: 8 }}>
          <Chip
            label={copy.allCategories}
            selected={category === 'all'}
            onPress={() => setCategory('all')}
          />
          {CATEGORIES.filter((value) =>
            session.garments.some((item) => item.category === value),
          ).map((value) => (
            <Chip
              key={value}
              label={t.categories[value]}
              selected={category === value}
              onPress={() => setCategory(value)}
            />
          ))}
        </ScrollView>
      ) : null}
      {empty ? (
        <Text style={[s.subtitle, { fontSize: 13 }]}>{copy.noGarments}</Text>
      ) : (
        <TileRail>
          {visible.map((garment) => {
            const order = chosen.indexOf(garment.key);
            return (
              <Tile
                key={garment.key}
                art={<GarmentArt garment={garment} />}
                label={garment.name}
                accessibilityLabel={copy.selectGarment(garment.name)}
                selected={order >= 0}
                badge={order >= 0 ? String(order + 1) : undefined}
                onPress={() => onToggle(garment.key)}
              />
            );
          })}
          <Tile
            mark="+"
            label={copy.addGarment}
            accessibilityLabel={copy.photographGarment}
            onPress={() => setAdding((value) => !value)}
          />
        </TileRail>
      )}
      {adding || empty ? (
        <View style={styles.sources}>
          <Button
            secondary
            label={t.photo.take}
            disabled={picking}
            onPress={() => pick(true)}
            style={{ flex: 1 }}
          />
          <Button
            secondary
            label={t.photo.choose}
            disabled={picking}
            onPress={() => pick(false)}
            style={{ flex: 1 }}
          />
        </View>
      ) : null}
      {error ? (
        <Text
          accessibilityRole="alert"
          style={{ color: palette.rust, fontSize: 13 }}
        >
          {error}
        </Text>
      ) : null}
      <Button
        label={mainLabel(copy, chosen.length)}
        disabled={!person || !chosen.length}
        onPress={onContinue}
        style={styles.main}
      />
    </Mirror>
  );
}

const styles = StyleSheet.create({
  sources: { flexDirection: 'row', gap: 10 },
  main: { minHeight: 56, borderRadius: 28 },
});
