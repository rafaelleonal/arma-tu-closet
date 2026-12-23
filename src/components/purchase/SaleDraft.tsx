import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { useCopy } from '../../i18n';
import {
  reviewSaleDraft,
  type SaleDraftInput,
  type SalePreview,
} from '../../domain/saleDraft';
import { Button, Chip, useUI } from '../ui';
import { MotionPressable } from '../Feedback';
import { SaleDraftPhoto, SaleDraftPreview } from './SaleDraftPreview';

const empty: SaleDraftInput = {
  photo: false,
  size: '',
  brand: '',
  defect: '',
  price: '',
};

/** Private seller rehearsal. The parent unmounts it when the sheet closes. */
export function SaleDraft({ onResetScroll }: { onResetScroll: () => void }) {
  const { palette: p } = useUI();
  const t = useCopy().sale;
  const [draft, setDraft] = useState<SaleDraftInput>(empty);
  const [preview, setPreview] = useState<SalePreview>();
  const [invalid, setInvalid] = useState(false);
  const [discarded, setDiscarded] = useState(false);
  function update(patch: Partial<SaleDraftInput>) {
    setDraft({ ...draft, ...patch });
    setInvalid(false);
  }
  function discard() {
    setDraft(empty);
    setPreview(undefined);
    setInvalid(false);
    setDiscarded(true);
    onResetScroll();
  }
  if (discarded)
    return (
      <View style={{ gap: 16 }}>
        <Text style={{ color: p.ink }}>{t.discarded}</Text>
        <Button
          label={t.restart}
          onPress={() => {
            setDiscarded(false);
            onResetScroll();
          }}
        />
      </View>
    );
  return (
    <View style={{ gap: 20 }}>
      <Text style={{ color: p.muted, fontSize: 14, lineHeight: 20 }}>
        {preview ? t.privacy : t.intro}
      </Text>
      <SaleDraftPhoto chosen={draft.photo} />
      {preview ? (
        <SaleDraftPreview
          preview={preview}
          onEdit={() => {
            setPreview(undefined);
            onResetScroll();
          }}
        />
      ) : (
        <>
          {!draft.photo ? (
            <Button label={t.choose} onPress={() => update({ photo: true })} />
          ) : (
            <>
              <Field
                label={t.size}
                value={draft.size}
                maxLength={20}
                onChangeText={(size) => update({ size })}
              />
              <Field
                label={t.brand}
                value={draft.brand}
                maxLength={60}
                onChangeText={(brand) => update({ brand })}
              />
              <Text
                style={{
                  color: p.ink,
                  fontSize: 14,
                  lineHeight: 20,
                  fontWeight: '600',
                }}
              >
                {t.condition}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {(['good', 'worn'] as const).map((condition) => (
                  <Chip
                    key={condition}
                    label={t[condition]}
                    selected={draft.condition === condition}
                    onPress={() => update({ condition })}
                  />
                ))}
              </View>
              <Field
                label={draft.condition === 'worn' ? t.defect : t.optionalDefect}
                value={draft.defect}
                maxLength={200}
                onChangeText={(defect) => update({ defect })}
              />
              <Field
                label={t.price}
                value={draft.price}
                maxLength={9}
                numeric
                onChangeText={(price) => update({ price })}
              />
              <Text
                accessibilityRole="header"
                style={{
                  color: p.ink,
                  fontSize: 18,
                  lineHeight: 24,
                  fontWeight: '600',
                }}
              >
                {t.measurements}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
                <View style={{ flex: 1, minWidth: 120 }}>
                  <Field
                    label={t.width}
                    value={draft.widthCm ?? ''}
                    maxLength={6}
                    numeric
                    onChangeText={(widthCm) => update({ widthCm })}
                  />
                </View>
                <View style={{ flex: 1, minWidth: 120 }}>
                  <Field
                    label={t.length}
                    value={draft.lengthCm ?? ''}
                    maxLength={6}
                    numeric
                    onChangeText={(lengthCm) => update({ lengthCm })}
                  />
                </View>
              </View>
              {invalid ? (
                <Text accessibilityRole="alert" style={{ color: p.ink }}>
                  {t.invalid}
                </Text>
              ) : null}
              <Button
                label={t.review}
                onPress={() => {
                  const result = reviewSaleDraft(draft);
                  setInvalid(!result);
                  setPreview(result);
                  if (result) onResetScroll();
                }}
              />
            </>
          )}
        </>
      )}
      {draft.photo && (
        <MotionPressable
          accessibilityRole="button"
          onPress={discard}
          style={{
            minHeight: 48,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text
            style={{
              color: p.muted,
              fontSize: 16,
              lineHeight: 22,
              fontWeight: '600',
            }}
          >
            {t.discard}
          </Text>
        </MotionPressable>
      )}
    </View>
  );
}

function Field({
  label,
  value,
  onChangeText,
  maxLength,
  numeric,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  maxLength: number;
  numeric?: boolean;
}) {
  const { palette: p } = useUI();
  return (
    <View style={{ gap: 6 }}>
      <Text
        style={{
          color: p.ink,
          fontSize: 14,
          lineHeight: 20,
          fontWeight: '600',
        }}
      >
        {label}
      </Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        maxLength={maxLength}
        keyboardType={numeric ? 'decimal-pad' : 'default'}
        style={{
          color: p.ink,
          borderColor: p.line,
          borderWidth: 1,
          borderRadius: 14,
          backgroundColor: p.white,
          minHeight: 48,
          padding: 12,
          fontSize: 16,
        }}
      />
    </View>
  );
}
