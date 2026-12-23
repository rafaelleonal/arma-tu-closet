export const listing = {
  collapse: 'Hide comparison',
  example: 'Example listing',
  shortTitle: 'Jacket',
  amount: 'MX$420',
  title: 'Denim jacket',
  photo: 'Example blue denim jacket',
  details: 'Size M',
  condition: 'Worn cuffs. Includes a spare button.',
  measurements: 'Flat measurements',
  width: (cm: number) => `${cm} cm pit to pit`,
  length: (cm: number) => `${cm} cm long`,
  price: 'MX$350 + MX$70 shipping',
  total: 'Total MX$420',
  compare: 'See with my clothes',
  expand: 'Compare measurements',
  heading: 'Compare with your jacket',
  hint: 'Lay a jacket that fits you well flat without stretching it.',
  widthLabel: 'Pit-to-pit width (cm)',
  lengthLabel: 'Length from shoulder (cm)',
  invalid: 'Enter a measurement greater than 0 and up to 200 cm.',
  difference: (axis: 'width' | 'length', differenceCm: number): string => {
    const value = Math.round(Math.abs(differenceCm) * 100) / 100;
    if (value === 0)
      return axis === 'width'
        ? 'The sample jacket is the same width.'
        : 'The sample jacket is the same length.';
    const direction =
      axis === 'width'
        ? differenceCm > 0
          ? 'wider'
          : 'narrower'
        : differenceCm > 0
          ? 'longer'
          : 'shorter';
    return `The sample jacket is ${value} cm ${direction}.`;
  },
  privacy:
    'These measurements clear when you close. This comparison does not guarantee size or fit.',
  simulation:
    'This jacket isn’t for sale. The price and shipping are examples.',
};
