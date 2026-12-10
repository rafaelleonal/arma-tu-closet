import React from 'react';
import { View } from 'react-native';
import {
  FITS,
  PATTERNS,
  kindsFor,
  type Category,
  type Fit,
  type GarmentKind,
  type Pattern,
} from '../../domain';
import { useCopy } from '../../i18n';
import { hasTenueLayer } from '../TenueWardrobe';
import { Tenue } from '../Tenue';
import { Chip, FieldLabel, useUI } from '../ui';

export interface Description {
  kind?: GarmentKind;
  pattern?: Pattern;
  fit?: Fit;
}

/** One value or none: tapping the chosen chip goes back to "not set". */
function SingleChoice<T extends string>({
  preview,
  title,
  options,
  value,
  labels,
  onChange,
}: {
  preview?: React.ReactNode;
  title: string;
  options: readonly T[];
  value?: T;
  labels: Record<T, string>;
  onChange: (value: T | undefined) => void;
}) {
  const { s } = useUI();
  const choices = (
    <View style={[s.wrap, preview ? { flex: 1 } : undefined]}>
      {options.map((option) => (
        <Chip
          key={option}
          label={labels[option]}
          selected={value === option}
          onPress={() => onChange(value === option ? undefined : option)}
        />
      ))}
    </View>
  );
  return (
    <>
      <FieldLabel>{title}</FieldLabel>
      {preview ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {choices}
          {preview}
        </View>
      ) : (
        choices
      )}
    </>
  );
}

/** Type, pattern and fit; types are only the ones that belong to the category. */
export function DescriptionChoices({
  category,
  primaryColor,
  value,
  onChange,
  titles,
}: {
  category: Category;
  primaryColor?: string;
  value: Description;
  onChange: (patch: Description) => void;
  titles: { kind: string; pattern: string; fit: string };
}) {
  const t = useCopy();
  const kinds = kindsFor(category);
  return (
    <>
      <SingleChoice
        preview={
          kinds.some(hasTenueLayer) ? (
            <Tenue
              wardrobe
              garmentColor={primaryColor}
              size={88}
              kind={value.kind}
            />
          ) : undefined
        }
        title={titles.kind}
        options={kinds}
        value={value.kind}
        labels={t.kinds}
        onChange={(kind) => onChange({ kind })}
      />
      <SingleChoice
        title={titles.pattern}
        options={PATTERNS}
        value={value.pattern}
        labels={t.patterns}
        onChange={(pattern) => onChange({ pattern })}
      />
      <SingleChoice
        title={titles.fit}
        options={FITS}
        value={value.fit}
        labels={t.fits}
        onChange={(fit) => onChange({ fit })}
      />
    </>
  );
}
