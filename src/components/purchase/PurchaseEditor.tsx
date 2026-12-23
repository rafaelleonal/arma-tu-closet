import { STICKER_PAPER } from '../Sticker';
import { useTheme } from '../../theme/ThemeProvider';
import type { FitNote } from '../../storage/fitNotes';
import React, { useState } from 'react';
import {
  Image,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { CATEGORIES, COLOR_OPTIONS, type Category } from '../../domain';
import { useCopy, colorName } from '../../i18n';
import { useUI, colorHex } from '../ui';
import { WardrobeIcon } from '../WardrobeIcon';
import { PurchaseLink } from './PurchaseLink';
import { useShopCopy } from './useShopCopy';
import { Tried } from '../fit-notes/useStoreFit';

type Props = {
  uri?: string;
  hasPhoto: boolean;
  name?: string;
  brand?: string;
  category?: Category;
  colors: string[];
  link?: string;
  onLinkChange: (next?: string) => void;
  onCategory: (category: Category, exact?: boolean) => void;
  onColors: (colors: string[]) => void;
  onReplacePhoto: () => void;
  onTried?: () => void;
  receipt?: FitNote;
};
export function PurchaseEditor(props: Props) {
  const t = useCopy();
  const [field, setField] = useState<'category' | 'colors'>();
  const { category, colors, hasPhoto } = props;
  const editing =
    field ?? (!category ? 'category' : !colors.length ? 'colors' : undefined);

  return (
    <View style={{ gap: 12 }}>
      <ItemHeader value={props} compact={!!editing} />
      {editing ? (
        <Choices
          field={editing}
          value={props}
          done={() => setField(undefined)}
        />
      ) : (
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          <Choice
            label={t.categories[category!]}
            onPress={() => setField('category')}
            edit
          />
          <Choice
            label={t.list(colors.map((k) => colorName(t, k)))}
            color={colors[0]}
            onPress={() => setField('colors')}
            edit
          />
        </View>
      )}
      {!editing && (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <Tried onTried={props.onTried} receipt={props.receipt} />
          {hasPhoto && (
            <PurchaseLink link={props.link} onChange={props.onLinkChange} />
          )}
        </View>
      )}
    </View>
  );
}
function Choices({
  field,
  value,
  done,
}: {
  field: 'category' | 'colors';
  value: Props;
  done: () => void;
}) {
  const t = useCopy(),
    c = useShopCopy();
  const { palette: p } = useUI();
  const kind = field === 'category';
  const [multi, setMulti] = useState(value.colors.length > 1);
  return (
    <View style={{ gap: 10 }}>
      {(kind ? !value.hasPhoto || value.category : true) && (
        <Text style={{ fontSize: 16, fontWeight: '600', color: p.ink }}>
          {kind ? c.what : c.whichColor}
        </Text>
      )}
      <View style={{ flexDirection: 'row', gap: 7, flexWrap: 'wrap' }}>
        {kind ? (
          <Kinds value={value} done={done} />
        ) : (
          COLOR_OPTIONS.map((k) => (
            <Choice
              key={k}
              label={colorName(t, k)}
              color={k}
              selected={value.colors.includes(k)}
              onPress={() => {
                if (!multi) {
                  if (!value.colors.includes(k)) value.onColors([k]);
                  done();
                  return;
                }
                if (value.colors.includes(k)) {
                  if (value.colors.length > 1)
                    value.onColors(value.colors.filter((color) => color !== k));
                } else value.onColors([...value.colors, k]);
              }}
            />
          ))
        )}
      </View>
      {!kind && !multi && value.colors.length > 0 && (
        <Choice label={c.moreColors} onPress={() => setMulti(true)} />
      )}
      {!kind && multi && <Choice label={t.marketReview.done} onPress={done} />}
    </View>
  );
}
function Choice({
  label,
  onPress,
  selected,
  edit,
  color,
}: {
  label: string;
  onPress: () => void;
  selected?: boolean;
  edit?: boolean;
  color?: string;
}) {
  const { palette: p } = useUI();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 44,
        paddingVertical: 8,
        paddingHorizontal: 13,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        borderRadius: 18,
        backgroundColor: pressed || selected ? p.line : p.wash,
        maxWidth: '100%',
      })}
    >
      {color && (
        <View
          style={{
            width: 16,
            height: 16,
            borderRadius: 8,
            backgroundColor: colorHex[color],
            borderColor: p.line,
            borderWidth: 1,
          }}
        />
      )}
      <Text style={{ color: p.ink, fontSize: 15, flexShrink: 1 }}>{label}</Text>
      {edit && <WardrobeIcon name="next" size={13} color={p.muted} />}
    </Pressable>
  );
}

function ItemHeader({
  value: props,
  compact,
}: {
  value: Props;
  compact: boolean;
}) {
  const { palette: p } = useUI();
  const { height } = useWindowDimensions();
  const { isDark } = useTheme();
  const t = useCopy(),
    c = useShopCopy();
  const { uri, name, category, hasPhoto, brand } = props;
  const label = name ?? (category ? t.categories[category] : undefined);
  return (
    <>
      {uri && (
        <View
          style={{
            backgroundColor: isDark ? STICKER_PAPER : p.wash,
            borderRadius: 24,
            alignItems: 'center',
            justifyContent: 'center',
            height: Math.max(
              155,
              Math.min(284, height * (compact ? 0.235 : 0.326)),
            ),
          }}
        >
          <Image
            source={{ uri }}
            testID="isolated-piece"
            resizeMode="contain"
            style={{ width: '85%', height: '87%' }}
            accessibilityLabel={label ?? c.check}
          />
        </View>
      )}
      {hasPhoto && !uri && (
        <Text
          accessibilityRole="alert"
          style={{ color: p.muted, fontSize: 15, lineHeight: 21 }}
        >
          {c.reference}
        </Text>
      )}
      {(label || hasPhoto) && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{ flex: 1, gap: 3 }}>
            {!!brand && (
              <Text
                style={{ color: p.muted, letterSpacing: 1.2, fontSize: 13 }}
              >
                {brand}
              </Text>
            )}
            <Text
              accessibilityRole="header"
              style={{
                fontSize: 24,
                letterSpacing: -0.7,
                fontWeight: '600',
                color: p.ink,
              }}
            >
              {label ?? c.what}
            </Text>
          </View>
          {hasPhoto && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={c.usePhoto}
              onPress={props.onReplacePhoto}
              style={{ minHeight: 44, justifyContent: 'center' }}
            >
              <Text style={{ fontSize: 15, color: p.rust }}>{c.another}</Text>
            </Pressable>
          )}
        </View>
      )}
    </>
  );
}

function Kinds({ value, done }: { value: Props; done: () => void }) {
  const [general, setGeneral] = useState(!value.hasPhoto);
  const t = useCopy(),
    c = useShopCopy();
  return (
    <>
      {CATEGORIES.map((k) => (
        <Choice
          key={k}
          label={general ? t.categories[k] : c.pieces[k]}
          selected={value.category === k}
          onPress={() => {
            value.onCategory(k, !general);
            done();
          }}
        />
      ))}
      {!general && <Choice label={c.other} onPress={() => setGeneral(true)} />}
    </>
  );
}
