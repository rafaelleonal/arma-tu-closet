import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import {
  formatPrice,
  typedPrice,
  type Price,
} from '../../domain/purchasePrice';
import { useUI } from '../ui';
import { Choice } from './Choice';
import { useShopCopy } from './useShopCopy';

/** Read from the photo or written by the person, who can also leave it out. */
export function PurchasePrice({
  price,
  onChange,
}: {
  price?: Price;
  onChange: (price: Price | null) => void;
}) {
  const c = useShopCopy();
  const { palette: p } = useUI();
  const [text, setText] = useState<string>();
  const [invalid, setInvalid] = useState(false);
  // Clearing the field to write another amount keeps the currency of the store.
  const [currency, setCurrency] = useState<Price['currency']>();
  if (text === undefined)
    return (
      <Choice
        label={price ? formatPrice(price) : c.addPrice}
        accessibilityLabel={
          price ? `${c.price}: ${formatPrice(price)}` : undefined
        }
        onPress={() => {
          setCurrency(price?.currency);
          setText(price ? formatPrice(price) : '');
        }}
        edit
      />
    );
  const parse = (value: string) =>
    value.trim() ? typedPrice(value, currency) : null;
  function write(value: string) {
    setText(value);
    setInvalid(false);
    // Kept while writing: the button below may be pressed without «Listo».
    const next = parse(value);
    if (next !== undefined) onChange(next);
  }
  function done() {
    if (parse(text ?? '') === undefined) setInvalid(true);
    else setText(undefined);
  }
  return (
    <View style={{ width: '100%', gap: 6 }}>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <TextInput
          autoFocus
          accessibilityLabel={c.price}
          value={text}
          onChangeText={write}
          placeholder="$"
          placeholderTextColor={p.muted}
          keyboardType="decimal-pad"
          maxLength={20}
          onSubmitEditing={done}
          style={{
            flex: 1,
            minHeight: 48,
            borderWidth: 1,
            borderColor: p.line,
            borderRadius: 18,
            paddingHorizontal: 14,
            fontSize: 16,
            color: p.ink,
            backgroundColor: p.paper,
          }}
        />
        <Choice label={c.priceDone} onPress={done} />
      </View>
      {invalid && (
        <Text
          accessibilityRole="alert"
          style={{ color: p.ink, fontSize: 14, lineHeight: 20 }}
        >
          {c.priceInvalid}
        </Text>
      )}
    </View>
  );
}
