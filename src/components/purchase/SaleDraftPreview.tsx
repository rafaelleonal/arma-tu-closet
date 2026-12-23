import React from 'react';
import { Text, View } from 'react-native';
import { Sticker } from '../Sticker';
import { sampleJacket } from './OutfitView';
import { useCopy } from '../../i18n';
import type { SalePreview } from '../../domain/saleDraft';
import { Button, useUI } from '../ui';

export function SaleDraftPreview({
  preview,
  onEdit,
}: {
  preview: SalePreview;
  onEdit: () => void;
}) {
  const { palette: p } = useUI();
  const t = useCopy().sale;
  return (
    <View style={{ gap: 14 }}>
      <Text
        accessibilityRole="header"
        style={{
          color: p.ink,
          fontSize: 24,
          lineHeight: 29,
          fontWeight: '600',
        }}
      >
        {t.preview}
      </Text>
      <Text style={{ color: p.ink, fontSize: 16, lineHeight: 22 }}>
        {t.size} · {preview.size}
      </Text>
      {preview.brand ? (
        <Text style={{ color: p.ink, fontSize: 16, lineHeight: 22 }}>
          {preview.brand}
        </Text>
      ) : null}
      <Text style={{ color: p.ink, fontSize: 16, lineHeight: 22 }}>
        {t[preview.condition]}
      </Text>
      <Text style={{ color: p.ink, fontSize: 16, lineHeight: 22 }}>
        {preview.defect || t.noDefects}
      </Text>
      {preview.widthCm ? (
        <Text style={{ color: p.ink, fontSize: 16, lineHeight: 22 }}>
          {t.widthSummary(preview.widthCm)}
        </Text>
      ) : null}
      {preview.lengthCm ? (
        <Text style={{ color: p.ink, fontSize: 16, lineHeight: 22 }}>
          {t.lengthSummary(preview.lengthCm)}
        </Text>
      ) : null}
      <Text style={{ color: p.muted, fontSize: 14, lineHeight: 20 }}>
        {t.zone}
      </Text>
      <Text
        style={{
          color: p.ink,
          fontSize: 24,
          lineHeight: 29,
          fontWeight: '600',
        }}
      >
        {t.amount(preview.priceMxn)}
      </Text>
      <Button label={t.edit} onPress={onEdit} />
    </View>
  );
}

export function SaleDraftPhoto({ chosen }: { chosen: boolean }) {
  const { palette: p } = useUI();
  const t = useCopy().sale;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
      }}
    >
      <View accessible accessibilityRole="image" accessibilityLabel={t.photo}>
        <Sticker
          item={sampleJacket}
          maxWidth={chosen ? 66 : 155}
          maxHeight={chosen ? 78 : 180}
          rotate={-6}
        />
      </View>
      {chosen && (
        <Text
          style={{
            flex: 1,
            fontSize: 17,
            lineHeight: 22,
            fontWeight: '600',
            color: p.ink,
          }}
        >
          {t.example}
        </Text>
      )}
    </View>
  );
}
