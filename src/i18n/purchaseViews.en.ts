import type { purchaseViews as es, SaidGarment } from './purchaseViews.es';

function said({ name, short }: SaidGarment) {
  const [noun, ...rest] = name.trim().split(' · ');
  const text = (short ? noun : [noun, ...rest].join(' ')).replace(
    /^(?:my|the|an?|your)\s+/i,
    '',
  );
  return /^\p{Lu}\p{Ll}/u.test(text)
    ? text[0].toLowerCase() + text.slice(1)
    : text;
}

export const purchaseViews: typeof es = {
  cover: {
    say: 'Try it on before you pay.',
    hint: 'One photo and you’ll see it on you.',
    photo: 'Take photo',
    capture: 'Use screenshot',
    without: 'Choose without a photo',
    example: 'AI example of a person wearing a denim jacket',
    saved: (days) =>
      days <= 0
        ? 'Saved today'
        : days === 1
          ? 'Saved yesterday'
          : `Saved ${days} days ago`,
    open: (name) => `Open ${name}`,
  },
  camera: {
    say: 'Let’s see it.',
    hint: 'Get the whole piece in.',
    gallery: 'Choose a photo or screenshot',
  },
  wait: {
    reading: 'Taking a look…',
    readingHint: 'Nothing has left your iPhone yet.',
    start: 'Putting it on you…',
    outfits: (count) =>
      count === 1
        ? 'With one outfit from your closet.'
        : `With ${count} outfits from your closet.`,
    alone: 'With what you’re wearing in your photo.',
    first: (ready) =>
      ready === 1 ? 'The first one is ready.' : 'Almost there…',
    left: (count) => (count === 1 ? 'One to go.' : `${count} to go.`),
  },
  look: {
    with: (garments) =>
      garments.length
        ? 'With your ' + garments.map(said).join(' and ')
        : 'With the clothes in your photo',
    occasion: {
      casual: 'This one’s for every day.',
      work: 'This one’s for work.',
      formal: 'This one’s for a formal event.',
      sport: 'This one’s for moving around.',
      outing: 'This one’s for going out.',
    },
    over: 'Throw it on and go.',
    rest: 'The rest is what you’re already wearing.',
    excluded: 'It’s a color you prefer to avoid.',
    yours: (name) => `From your closet: ${name}`,
    more: 'Other clothes',
    compare: 'Compare',
    save: 'Save and think about it',
    myPhoto: 'Change my photo',
  },
  compare: {
    title: 'Compare',
    ask: 'Which one do you like more?',
    hint: 'Tap a photo to choose.',
  },
  partial: 'I couldn’t make the others. These are ready.',
  stopped: {
    quota: 'No more try-ons for today',
    other: 'I can’t put it on you right now',
    meanwhile: 'Meanwhile, see what it goes with.',
    retry: 'Try again',
    save: 'Save for tomorrow',
  },
  consent: {
    title: 'Photos in Should I buy it?',
    allowed: 'With your permission',
    asking: 'Asks first',
    once: 'We only ask this once. From then on, when you choose an item in Should I buy it?, your photo, the item’s photo and the photos of your clothes that go with it are sent. You can change this in Settings.',
    photo:
      'When you continue, Tenue saves your photo on this phone for next time. You can delete it in Settings.',
    sends: 'It is then sent to put the item on you.',
    asks: 'We’ll ask before sending it.',
    given:
      'In Should I buy it? you agreed to send your photo, the item’s photo and the photos of your clothes that go with it each time you choose an item.',
    withdraw: 'Ask me again',
    withdrawn: 'Next time it asks before sending.',
    failed: 'It couldn’t be changed. Try again.',
  },
  idea: {
    seen: 'You’ve seen it on. Taking it home?',
    unseen: 'Want to try it on?',
    wear: 'See it on me',
    bought: 'I bought it',
    drop: 'Not this one',
    dropAsk: 'Remove it from your ideas?',
    dropBody: 'Its photos and your views will be deleted. It can’t be undone.',
    dropYes: 'Yes, remove it',
    dropNo: 'Keep it',
    store: 'View store',
    storePhoto: 'Store photo',
    others: 'Your other ideas',
  },
  buy: {
    title: 'Add it to your closet?',
    piece: 'Item',
    color: 'Color',
    size: 'Size',
    addSize: 'Add',
    add: 'Add to my closet',
    adding: 'Adding…',
    notYet: 'Not yet',
    failed: 'It couldn’t be added. Your idea is still saved.',
    done: 'It’s yours',
    place: {
      top: 'It’s in your closet, with your tops.',
      bottom: 'It’s in your closet, with your bottoms.',
      'one-piece': 'It’s in your closet, with your one-pieces.',
      shoes: 'It’s in your closet, with your shoes.',
      layer: 'It’s in your closet, with your layers.',
      accessory: 'It’s in your closet, with your accessories.',
    },
    outfit: 'Build its first outfit',
    close: 'Done',
  },
};
