import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useCopy } from '../../i18n';
import { WardrobeIcon } from '../WardrobeIcon';
import { Tenue } from '../Tenue';
import { Sheet } from '../Sheet';
import { Button, useUI } from '../ui';

export function WearCount({ own, count }: { own: number; count: number }) {
  const [open, set] = useState(false);
  const close = () => set(false);
  const { palette: p } = useUI();
  const t = useCopy();
  const c = t.settings;
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={c.dataCounts(own, count)}
        onPress={() => set(true)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          minHeight: 44,
          gap: 6,
        }}
      >
        <Text
          style={{ fontSize: 13, lineHeight: 19, color: p.rust, flexShrink: 1 }}
        >
          {c.dataCounts(own, count)}
        </Text>
        <WardrobeIcon name="next" size={14} color={p.rust} />
      </Pressable>
      {open && (
        <Sheet
          title={c.wears(count)}
          onClose={close}
          hideHeader
          softFooter
          footer={
            <Button
              label={c.understood}
              onPress={close}
              style={{ minHeight: 54, borderRadius: 28 }}
            />
          }
        >
          <View
            style={{
              alignItems: 'center',
              gap: 16,
              marginTop: 20,
              marginBottom: 22,
            }}
          >
            <Tenue size={86} mood="happy" kind="sweater" />
            <Text
              accessibilityRole="header"
              style={{
                fontSize: 36,
                letterSpacing: -1.45,
                color: p.ink,
                fontWeight: '600',
              }}
            >
              {c.wears(count)}
            </Text>
            <Text
              style={{
                maxWidth: 295,
                fontSize: 16,
                lineHeight: 22,
                textAlign: 'center',
                color: p.ink,
              }}
            >
              {c.rotationHint}
            </Text>
          </View>
          <View
            style={{
              backgroundColor: p.white,
              paddingHorizontal: 18,
              borderRadius: 20,
            }}
          >
            <Meaning icon="heart" label={t.common.save} note={c.favoriteHint} />
            <View style={{ height: 1, backgroundColor: p.wash }} />
            <Meaning icon="check" label={t.tryOn.wearNow} note={c.wearHint} />
          </View>
        </Sheet>
      )}
    </>
  );
}

function Meaning({
  icon,
  label,
  note,
}: {
  icon: 'heart' | 'check';
  label: string;
  note: string;
}) {
  const { palette: p } = useUI();
  return (
    <View style={{ flexDirection: 'row', gap: 15, paddingVertical: 18 }}>
      <WardrobeIcon name={icon} size={22} color={p.ink} />
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={{ fontSize: 17, fontWeight: '600', color: p.ink }}>
          {label}
        </Text>
        <Text style={{ fontSize: 14, lineHeight: 19, color: p.muted }}>
          {note}
        </Text>
      </View>
    </View>
  );
}
