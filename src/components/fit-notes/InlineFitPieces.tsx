import { STICKER_PAPER } from '../Sticker';
import React from 'react';
import { Image, Pressable, Text, TextInput, View } from 'react-native';
import { FIT_NOTE_LIMITS } from '../../storage/fitNotes';
import { useUI } from '../ui';
import { WardrobeIcon } from '../WardrobeIcon';

export function InlineItem({
  name,
  photo,
  brand,
  reference,
  composition,
}: {
  name: string;
  photo?: string;
  brand: string;
  reference: string;
  composition: string;
}) {
  const { palette: p } = useUI();
  const detail = reference
    .toLowerCase()
    .startsWith(`${name.trim().toLowerCase()} · `)
    ? reference.slice(name.trim().length + 3)
    : reference;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
      {photo && (
        <Image
          accessible={false}
          source={{ uri: photo }}
          resizeMode="contain"
          style={{
            width: 62,
            height: 76,
            borderRadius: 12,
            backgroundColor: STICKER_PAPER,
          }}
        />
      )}
      <View style={{ flex: 1, gap: 3 }}>
        {!!brand && (
          <Text style={{ color: p.muted, fontSize: 13 }}>{brand}</Text>
        )}
        <Text
          style={{
            color: p.ink,
            fontSize: 19,
            lineHeight: 24,
            fontWeight: '600',
          }}
        >
          {name}
        </Text>
        {!!detail && detail.toLowerCase() !== name.trim().toLowerCase() && (
          <Text style={{ color: p.muted, fontSize: 13, lineHeight: 18 }}>
            {detail}
          </Text>
        )}
        {!!composition && (
          <Text style={{ color: p.muted, fontSize: 13, lineHeight: 18 }}>
            {composition}
          </Text>
        )}
      </View>
    </View>
  );
}

export function InlineSize({
  title,
  camera,
  other,
  options,
  size,
  writing,
  onOther,
  onChange,
  onPick,
}: {
  title: string;
  camera?: { label: string; onPress: () => void; disabled: boolean };
  other: string;
  options: string[];
  size: string;
  writing: boolean;
  onOther: () => void;
  onChange: (value: string) => void;
  onPick: (value: string) => void;
}) {
  const { palette: p } = useUI();
  return (
    <View style={{ gap: 10 }}>
      <Text
        accessibilityRole="header"
        style={{
          color: p.ink,
          fontSize: 21,
          lineHeight: 27,
          fontWeight: '600',
        }}
      >
        {title}
      </Text>

      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={title}
        style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}
      >
        {options.map((option) => (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityState={{ checked: !writing && size === option }}
            aria-checked={!writing && size === option}
            onPress={() => onPick(option)}
            style={({ pressed }) => ({
              minWidth: 46,
              minHeight: 48,
              paddingHorizontal: 9,
              justifyContent: 'center',
              alignItems: 'center',
              borderRadius: 13,
              borderWidth: 1.5,
              borderColor: !writing && size === option ? p.ink : p.line,
              backgroundColor: !writing && size === option ? p.wash : p.paper,
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <Text style={{ color: p.ink, fontSize: 17 }}>{option}</Text>
          </Pressable>
        ))}
      </View>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 6,
          flexWrap: 'wrap',
        }}
      >
        {camera && (
          <Pressable
            accessibilityRole="button"
            disabled={camera.disabled}
            onPress={camera.onPress}
            style={{
              minHeight: 44,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 7,
            }}
          >
            <WardrobeIcon name="camera" color={p.rust} size={19} />
            <Text style={{ fontSize: 15, color: p.rust }}>{camera.label}</Text>
          </Pressable>
        )}
        <Pressable
          accessibilityRole="button"
          onPress={onOther}
          style={{
            justifyContent: 'center',
            minHeight: 48,
            paddingHorizontal: 9,
          }}
        >
          <Text style={{ color: p.rust, fontSize: 15 }}>{other}</Text>
        </Pressable>
      </View>
      {writing && (
        <TextInput
          accessibilityLabel={title}
          value={size}
          maxLength={FIT_NOTE_LIMITS.size}
          autoCapitalize="characters"
          autoCorrect={false}
          onChangeText={onChange}
          style={{
            color: p.ink,
            backgroundColor: p.wash,
            borderRadius: 13,
            paddingHorizontal: 14,
            paddingVertical: 12,
            minHeight: 48,
            fontSize: 17,
          }}
        />
      )}
    </View>
  );
}
