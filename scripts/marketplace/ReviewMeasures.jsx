import React from 'react';
import { View, TextInput } from 'react-native';
import {
  compareJacketMeasurement,
  EXAMPLE_JACKET,
} from '../../src/domain/compareJacket';
import {
  Action,
  Back,
  Garment,
  Label,
  center,
  row,
  useReview,
} from './ReviewUI';

const axes = [EXAMPLE_JACKET.widthCm, EXAMPLE_JACKET.lengthCm];
function Result({ value, i }) {
  const { c, t, language, p } = useReview();
  const result = compareJacketMeasurement(value, axes[i]);
  if (result.status === 'empty') return null;
  if (result.status === 'invalid')
    return (
      <Label accessibilityRole="alert" size={14} style={{ color: p.rust }}>
        {t.listing.invalid}
      </Label>
    );
  const d = result.differenceCm;
  const distance = Math.abs(d).toLocaleString(
    language === 'es' ? 'es-MX' : 'en-US',
  );
  const copy =
    d === 0 ? c.same[i] : distance + ' cm ' + (d > 0 ? c.more[i] : c.less[i]);
  return (
    <Label
      bold
      size={15}
      accessibilityLiveRegion="polite"
      style={{ color: p.rust }}
    >
      {copy}
    </Label>
  );
}

function Axis({ i, value, update }) {
  const { p, c } = useReview();
  const label = i ? c.shoulder : c.chest;
  return (
    <View style={{ gap: 8 }}>
      <Label size={15}>{label}</Label>
      <View style={{ ...row, gap: 15 }}>
        <View
          style={{
            ...row,
            gap: 8,
            backgroundColor: p.white,
            borderRadius: 15,
            paddingHorizontal: 14,
          }}
        >
          <TextInput
            keyboardType="decimal-pad"
            accessibilityLabel={label + ' (cm)'}
            placeholder="—"
            placeholderTextColor={p.muted}
            maxLength={7}
            style={{ width: 69, minHeight: 50, color: p.ink, fontSize: 18 }}
            value={value}
            onChangeText={update}
          />
          <Label muted>cm</Label>
        </View>
        <View style={{ width: 0, flexGrow: 1, gap: 2 }}>
          <Label size={14} muted>
            {c.onSale + ' · ' + axes[i] + ' cm'}
          </Label>
          <Result value={value} i={i} />
        </View>
      </View>
    </View>
  );
}
export function Measures({ back, edit, open, values, setValues }) {
  const { p, c, w, short, height } = useReview();
  const invalid = axes.some(
    (value, i) =>
      compareJacketMeasurement(values[i], value).status === 'invalid',
  );
  const size = Math.min(290, Math.round(w * 0.73), Math.max(139, height - 414));
  return (
    <View style={{ gap: short ? 13 : 22 }}>
      <Back
        title={edit ? c.yourJacket : c.measure}
        go={back}
        right={
          !edit && (
            <Label bold size={15}>
              {c.fit}
            </Label>
          )
        }
      />
      {edit ? (
        <View style={{ gap: 22 }}>
          <Label size={18}>{c.guidance}</Label>
          {axes.map((_, i) => (
            <Axis
              key={i}
              i={i}
              value={values[i]}
              update={(v) =>
                setValues((cur) => cur.map((value, j) => (i === j ? v : value)))
              }
            />
          ))}
          <View style={{ gap: 3 }}>
            <Label muted size={14}>
              {c.approximation}
            </Label>
            <Label muted size={14}>
              {c.privacy}
            </Label>
          </View>
          <Action title={c.done} disabled={invalid} onPress={back} />
        </View>
      ) : (
        <>
          <View style={{ ...center, gap: 14 }}>
            <Garment size={size} />
            <Label size={19} bold>
              {c.label}
            </Label>
          </View>
          <View style={{ gap: 17 }}>
            {axes.map((value, i) => (
              <View key={i} style={{ ...row, gap: 10 }}>
                <View style={{ flex: 1, gap: 3 }}>
                  <Label size={16} bold>
                    {i ? c.length : c.across}
                  </Label>
                  <Label size={14} muted>
                    {i ? c.shoulder : c.chest}
                  </Label>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 4 }}>
                  <Label bold size={22} style={{ color: p.rust }}>
                    {value} cm
                  </Label>
                  {compareJacketMeasurement(values[i], value).status ===
                    'valid' && <Result i={i} value={values[i]} />}
                </View>
              </View>
            ))}
          </View>
          <Label size={14} muted>
            {c.flat}
          </Label>
          <Action title={c.compare} onPress={open} />
        </>
      )}
    </View>
  );
}
