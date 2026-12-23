import type { shop as es } from './shop.es';
export const shop: typeof es = {
  pieces: {
    top: 'T-shirt',
    bottom: 'Pants',
    'one-piece': 'Dress',
    shoes: 'Shoes',
    layer: 'Jacket',
    accessory: 'Bag',
  },
  moreColors: 'More than one color',
  other: 'Other item',
  check: 'Edit item',
  usePhoto: 'Change photo',
  piece: 'Store item',
  what: 'What is it?',
  whichColor: 'What color is it?',
  read: 'Preparing the item…',
  reference: 'I couldn’t isolate this item. You’ll see a reference drawing.',
  sizes: 'Saved sizes',
  save: 'Save idea',
  tried: 'I tried it in store',
  adjust: 'Edit',
  privacy:
    'Cutout and text recognition run on this device. Photos are only sent if you confirm a fitting in the Mirror.',
  look: 'Your outfit',
  another: 'Change',
  titleCase: (part, color) => part + ' · ' + color,
};
