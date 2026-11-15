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
import { Chip, FieldLabel, useUI } from '../ui';

export interface Description {
  kind?: GarmentKind;
  pattern?: Pattern;
  fit?: Fit;
}

/** One value or none: tapping the chosen chip goes back to "not set". */
function SingleChoice<T extends string>({
  title,
  options,
  value,
  labels,
  onChange,
}: {
  title: string;
  options: readonly T[];
  value?: T;
  labels: Record<T, string>;
  onChange: (value: T | undefined) => void;
}) {
  const { s } = useUI();
  return (
    <>
      <FieldLabel>{title}</FieldLabel>
      <View style={s.wrap}>
        {options.map((option) => (
          <Chip
            key={option}
            label={labels[option]}
            selected={value === option}
            onPress={() => onChange(value === option ? undefined : option)}
          />
        ))}
      </View>
    </>
  );
}

/** Type, pattern and fit; types are only the ones that belong to the category. */
export function DescriptionChoices({
  category,
  value,
  onChange,
  titles,
}: {
  category: Category;
  value: Description;
  onChange: (patch: Description) => void;
  titles: { kind: string; pattern: string; fit: string };
}) {
  const t = useCopy();
  return (
    <>
      <SingleChoice
        title={titles.kind}
        options={kindsFor(category)}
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
