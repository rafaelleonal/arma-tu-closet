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
  reference:
    'I couldn’t isolate this item, so I can’t put it on you. Try a photo that shows all of it, with one person or nobody.',
  worn: 'I see several pieces in this photo.',
  price: 'Price',
  addPrice: 'Add price',
  priceDone: 'Done',
  priceInvalid: 'Enter just the price, for example 1,299.',
  sizes: 'My sizes',
  data: {
    clear: { sizes: 'Delete my sizes', ideas: 'Delete my shopping ideas' },
    confirm: {
      sizes: (count) =>
        `This deletes ${count === undefined ? 'all your saved sizes' : count === 1 ? '1 saved size' : `${count} saved sizes`}. It can’t be undone.`,
      ideas: (count) =>
        `This deletes ${count === undefined ? 'all your ideas and their photos' : count === 1 ? '1 idea and its photos' : `${count} ideas and their photos`}. It can’t be undone.`,
    },
    done: {
      sizes: 'Your sizes were deleted.',
      ideas: 'Your ideas and their photos were deleted.',
    },
  },
  save: 'Save idea',
  saveChanges: 'Save changes',
  saving: 'Saving…',
  keeps: 'The idea and its photo are saved only on this device.',
  saveErrors: {
    storage: 'The idea couldn’t be saved. Try again.',
    limit: 'You already have 30 ideas. Remove one to save this one.',
    'invalid-data':
      'Your ideas couldn’t be opened, so this one wasn’t saved. None were deleted.',
  },
  tried: 'I tried it in store',
  adjust: 'Edit',
  privacy:
    'Cutout and text recognition run on this device. Photos are only sent if you confirm a fitting in the Mirror.',
  look: 'Your outfit',
  another: 'Change',
  titleCase: (part, color) => part + ' · ' + color,
};
