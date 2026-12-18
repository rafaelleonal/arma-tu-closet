import type { MissingPiece } from '../domain/types';
import type { Copy } from './es';

const MISSING: Record<MissingPiece, string> = {
  shoes: 'shoes',
  top: 'a top',
  bottom: 'a bottom',
};

function missingBase(missing: MissingPiece[], onePieceWouldDo: boolean) {
  if (!onePieceWouldDo) return MISSING.shoes;
  if (missing.includes('top') && missing.includes('bottom'))
    return 'a top and a bottom, or a one-piece';
  return `${MISSING[missing.includes('top') ? 'top' : 'bottom']} or a one-piece`;
}

/** English. TypeScript keeps it in step with the Spanish catalog. */
export const en: Copy = {
  localFitting: {
    title: 'Personal fitting room',
    person: 'Your photo',
    jacket: 'Jacket',
    demo: 'Use the denim jacket',
    guide:
      'Choose a full-length photo facing the camera. Use a well-lit photo of the jacket by itself.',
    local: 'Photos are prepared on your Mac and sent only when you confirm.',
    consent: (processors: string, days: number) =>
      `I am an adult and the only person pictured. I agree to send both photos to ${processors} for this fitting. Google may retain requests flagged for safety for up to ${days} days.`,
    send: 'Send and try on',
    note: 'The previous test cost USD 0.046. Prices may vary.',
    reset: 'Clear and start over',
    wait: 'Generating your preview…',
    result: 'Approximate preview',
    invalid: 'Try a smaller JPG or PNG photo.',
    failed:
      'Could not generate. Clear this test to select your photos again. Three attempts per session.',
    choose: 'Choose photo',
    join: ' and ',
  },
  common: {
    appName: 'Tenue',
    retry: 'Try again',
    retryShort: 'Retry',
    tapToClose: 'Tap to close',
    optional: 'optional',
    save: 'Save',
    back: 'Back',
    close: 'Close',
    comingSoon: 'Coming soon…',
  },
  /** "a, b and c". */
  list: (items: string[]) =>
    items.length > 1
      ? `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
      : (items[0] ?? ''),
  categories: {
    top: 'Top',
    bottom: 'Bottom',
    'one-piece': 'One-piece',
    shoes: 'Shoes',
    layer: 'Outer layer',
    accessory: 'Accessory',
  },
  kinds: {
    tee: 'T-shirt',
    shirt: 'Shirt',
    polo: 'Polo',
    sweater: 'Sweater',
    hoodie: 'Hoodie',
    tank: 'Tank top',
    blouse: 'Blouse',
    jeans: 'Jeans',
    chinos: 'Chinos',
    trousers: 'Trousers',
    shorts: 'Shorts',
    skirt: 'Skirt',
    joggers: 'Joggers',
    leggings: 'Leggings',
    dress: 'Dress',
    jumpsuit: 'Jumpsuit',
    sneakers: 'Sneakers',
    boots: 'Boots',
    loafers: 'Loafers',
    'dress-shoes': 'Dress shoes',
    sandals: 'Sandals',
    heels: 'Heels',
    jacket: 'Jacket',
    blazer: 'Blazer',
    coat: 'Coat',
    cardigan: 'Cardigan',
    vest: 'Vest',
    hat: 'Cap or hat',
    belt: 'Belt',
    scarf: 'Scarf',
    bag: 'Bag',
    watch: 'Watch',
    jewelry: 'Jewelry',
    sunglasses: 'Sunglasses',
  },
  patterns: {
    solid: 'Solid',
    graphic: 'Graphic or logo',
    stripes: 'Stripes',
    checks: 'Checks',
    print: 'All-over print',
  },
  fits: {
    slim: 'Slim',
    regular: 'Regular',
    loose: 'Loose',
  },
  activities: {
    home: { label: 'At home', hint: 'Remote work or a quiet day' },
    work: { label: 'Work', hint: 'Office, meetings or clients' },
    study: { label: 'Study', hint: 'School, college or courses' },
    exercise: { label: 'Exercise', hint: 'Gym, training or sports' },
    errands: {
      label: 'Errands',
      hint: 'Shopping, appointments and getting around town',
    },
    leisure: { label: 'Free time', hint: 'Hobbies, walks and easy plans' },
    social: { label: 'Going out', hint: 'Coffee, dinners or friends' },
    events: { label: 'Events', hint: 'Celebrations and special occasions' },
  },
  plans: {
    title: 'What’s the plan?',
    everyday: 'Day to day',
    seeAll: 'See all plans',
    seeLess: 'Only my plans',
    apply: 'See outfits',
  },
  occasions: {
    casual: 'Everyday',
    work: 'Work',
    formal: 'Formal event',
    sport: 'Exercise',
    outing: 'Going out',
  },
  styles: {
    minimal: {
      label: 'Minimal',
      description: 'Simple lines and understated combinations.',
    },
    classic: {
      label: 'Classic',
      description: 'Timeless pieces and sober details.',
    },
    street: {
      label: 'Street',
      description: 'Street inspiration and casual contrasts.',
    },
    relaxed: {
      label: 'Relaxed',
      description: 'Comfort and an easygoing feel.',
    },
    creative: {
      label: 'Creative',
      description: 'Colors, mixes and details with personality.',
    },
    sport: {
      label: 'Sporty',
      description: 'Pieces with an athletic touch.',
    },
    girly: {
      label: 'Girly',
      description: 'Soft tones, bows and playful details.',
    },
    feminine: {
      label: 'Feminine',
      description: 'Defined silhouettes and delicate details.',
    },
  },
  colors: {
    negro: 'Black',
    blanco: 'White',
    gris: 'Gray',
    beige: 'Beige',
    azul: 'Blue',
    verde: 'Green',
    cafe: 'Brown',
    rojo: 'Red',
    rosa: 'Pink',
    amarillo: 'Yellow',
    morado: 'Purple',
    naranja: 'Orange',
  },
  reasons: {
    style: (styles: string) => `Today we’re going ${styles}.`,
    lightlyUsed: 'I included an item with few recorded wears.',
    occasion: {
      casual: 'We’re made for your everyday.',
      work: 'We’re made for work.',
      formal: 'We’re made for a formal event.',
      sport: 'We’re made for moving.',
      outing: 'We’re made for going out.',
    },
    warmth: (degrees: number) => `I chose layers for ${degrees} °C.`,
    favoriteColor: 'We’re wearing a color you like.',
    rotation: (days: number) => `No wear logged for us in ${days} days.`,
    rainReady: 'Shoes and layer are marked for rain.',
    oneColor: 'We’re all in one color.',
  },
  warnings: {
    occasionUntagged: 'Some items aren’t tagged for this occasion',
    warmth: (degrees: number) => `Check the warmth for ${degrees} °C`,
    wornRecently: 'Includes recently worn items',
    shoesNotRainReady: 'Shoes not marked for rain',
    noRainLayer: 'No layer marked for rain',
  },
  problems: {
    recommendation: (problem) => {
      switch (problem.kind) {
        case 'empty':
          return 'Start with something you wear often. Take a photo or add it by name.';
        case 'pinned-gone':
          return 'That item is no longer in your closet.';
        case 'pinned-unavailable':
          return 'Mark this item as available to style it.';
        case 'pinned-excluded':
          return 'This item has a color you avoid. You can change that in your preferences.';
        case 'pinned-missing':
          return `To style this item, add ${problem.missing.map((piece) => MISSING[piece]).join(' and ')} or check availability and the colors you avoid.`;
        case 'missing':
          return `You need ${missingBase(problem.missing, problem.onePieceWouldDo)} available without the colors you avoid. Add items or check availability and preferences.`;
      }
    },
    swap: (problem, category) => {
      switch (problem) {
        case 'outfit-changed':
          return 'The outfit changed or has items that aren’t available. Get new ideas.';
        case 'slot-missing':
          return 'This outfit has no item of that kind to swap.';
        case 'no-option':
          return `There’s no other ${en.categories[category].toLowerCase()} available that fits your preferences.`;
        default:
          return '';
      }
    },
  },
  demoNames: {
    'demo2-tee-white': 'White tee',
    'demo2-tee-gray': 'Gray tee',
    'demo2-shirt-denim': 'Denim shirt',
    'demo2-sweater-navy': 'Navy sweater',
    'demo2-top-black': 'Black top',
    'demo2-jacket-denim': 'Denim jacket',
    'demo2-jeans-blue': 'Blue jeans',
    'demo2-dress-white': 'White dress',
    'demo2-shoes-red': 'Red shoes',
    'demo2-boots-brown': 'Brown ankle boots',
  },
  storage: {
    opening: 'Opening your closet…',
    loadFailed:
      'We couldn’t open your local data. It wasn’t replaced. Try again; if it keeps happening, keep the browser or app data so it can be recovered.',
    saveFailedBecause: (reason: string) =>
      `${reason} Your latest changes are still on this screen. Retry before closing it.`,
    saveFailed:
      'Your latest changes weren’t saved. Check the available space and try again. Keep this screen open.',
    errors: {
      incompatible:
        'The saved format isn’t compatible. Your data wasn’t replaced.',
      incomplete: 'The change wasn’t saved because it has incomplete data.',
      'web-limit':
        'The web preview’s photo limit was reached. Shrink or remove a photo and save again. Previously saved data is kept.',
    },
  },
  today: {
    title: 'Today',
    aiChosen: 'Top pick chosen with AI.',
    aiPending: 'I’m comparing your outfits…',
    aiChoose: 'Choose with AI',
    aiFailed: 'The AI couldn’t pick this time. Your outfits are still here.',
    firstOutfit: 'Let’s open your closet',
    firstHint: 'Start with the piece you always reach for.',
    addFirst: 'Add my first item',
    emptyTitle: 'Let’s see what we can pair',
    noMoreIdeas: 'I’m out of ideas for today.',
    goToCloset: 'Go to my closet',
    showPrevious: 'Show earlier ones',
    reviewStyle: 'Review my style',
  },
  closet: {
    all: 'All',
    edit: (name: string) => `Edit ${name}`,
    emptyCategory: 'You have no items in this category.',
    title: 'My closet',
    addShort: '+ Add item',
    add: 'Add item',
    build: 'Build an outfit',
    emptyHint:
      'First step: add an item. With a top and a bottom I can already put your first outfit together.',
    emptySlots: ['Top', 'Bottom', 'Shoes (optional)'],
    emptyProgress: '0 of 2 for your first outfit',
    showDemo: 'See the example closet',
    cutoutAll: (count: number) =>
      `Remove the background from ${count} ${count === 1 ? 'item' : 'items'}`,
    cutoutProgress: (done: number, total: number) =>
      `Removing backgrounds… ${done} of ${total}`,
    cutoutLocal: 'It happens on your phone. Your original photos stay.',
  },
  companion: {
    title: 'Your Tenue',
    hint: 'Choose how Tenue looks when explaining an outfit in Today.',
    looks: {
      headphones: 'Headphones',
      scarf: 'Scarf',
      classic: 'Classic',
      matcha: 'Matcha',
      bow: 'Bow',
      sun: 'Shades',
      coffee: 'Coffee',
    },
  },
  style: {
    title: 'My style',
    colors: 'Colors',
    routine: 'My routine',
    routineHint: 'Choose the plans that are part of your week.',
  },
  combine: {
    title: 'Style it',
    stays: (name: string) => `${name} stays.`,
  },
  settings: {
    title: 'Settings',
    theme: 'Theme',
    language: 'Language',
    languageAuto: 'Automatic',
    rotation: 'Wait before repeating an item',
    days: (days: number) => `${days} days`,
    noWait: 'None',
    personalize: 'Personalize again',
    dataTitle: 'Your data',
    dataPrivacy:
      'Your clothes and photos are stored only on this device, with no cloud copy. If you delete the app, they are lost.',
    dataPrivacyAnalysis:
      'Only Analyze photo sends a photo of an item to OpenAI.',
    forgetTryOnPhoto: 'Delete my fitting room photo',
    tryOnPhotoDeleted: 'Your fitting room photo was deleted from this phone.',
    dataPrivacyAnalysisCloud:
      'Only Analyze photo sends a photo of an item, to OpenRouter and an Anthropic Claude model, which don’t keep it.',
    dataPrivacyStylist:
      'The stylist sends item names and details to the AI, never photos.',
    dataCounts: (own: number, worn: number) =>
      `${own} ${own === 1 ? 'item of your own' : 'items of your own'} · ${worn} ${worn === 1 ? 'wear logged' : 'wears logged'}`,
    weatherCredit: 'Automatic weather: data from Open-Meteo',
    dataPrivacyTryOn:
      'The fitting room sends your photo and the garment’s only when you confirm, with an Apple session.',
    accountTitle: 'Account',
    accountSignedIn:
      'Signed in with Apple. Only the fitting room uses it, to send your photos.',
    signOut: 'Sign out',
    deleteAccount: 'Delete account',
    deleteTitle: 'Delete your account?',
    deleteBody:
      'Your account is removed from the server. Your closet and photos stay on this phone.',
    deleteConfirm: 'Delete',
    deleteCancel: 'Cancel',
    accountDeleted: 'Your account was deleted.',
    accountFailed: 'That didn’t work. Check your connection and try again.',
  },
  notices: {
    goalSaved: 'Your goal is saved.',
    stylesSaved: 'Your styles are saved.',
    itemSaved: 'Done, it’s saved.',
    itemDeleted: 'Done, it’s out of your closet.',
    allSet: (name: string) => (name ? `All set, ${name}.` : 'All set.'),
    unsaved: 'Removed from saved.',
    outfitSaved: 'Outfit saved.',
    wearFailed:
      'Couldn’t log it: check the date and that the items are still available.',
    alreadyWorn: 'You already logged it today.',
    worn: 'Noted: you wore it today.',
    demoReady: 'Done, this is the example closet.',
    swapped: 'Item swapped for another from your closet.',
  },
  appearance: {
    layout: 'Layout',
    wide: 'Roomy',
    compact: 'Compact',
    reasons: 'Explanations',
    warningsStay: 'Warnings stay visible.',
    reasonsToggle: 'Show outfit explanations',
    haptics: 'Vibration',
    themeLabel: (name: string) => `${name} theme`,
  },
  themes: {
    mist: 'Mist',
    linen: 'Linen',
    paper: 'Paper',
    midnight: 'Midnight',
    sage: 'Sage',
    bubblegum: 'Bubblegum',
    mauve: 'Mauve',
  },
  demo: {
    banner: 'EXAMPLE CLOSET',
    useMine: 'Use my clothes',
  },
  outfit: {
    save: 'Save outfit',
    unsave: 'Remove outfit from saved',
    wore: 'I wore it today',
    another: 'Show me another',
    title: 'Your outfit',
    savedNote: 'Saved as it was; it doesn’t consider today’s weather.',
    page: (page: number, total: number) => `Idea ${page} of ${total}`,
    pageCount: (page: number, total: number) => `${page} of ${total}`,
  },
  swap: {
    title: (category: string) => `Swap · ${category}`,
    insteadOf: (name: string) => `Instead of ${name}.`,
    swapFor: (name: string) => `Swap for ${name}`,
    none: (excludedColors: boolean) =>
      `No other one available${excludedColors ? ' without the colors you avoid' : ''}. Add one in My closet.`,
  },
  art: {
    photo: 'Photo',
    demoPhoto: 'Example photo',
    drawing: 'Generic drawing',
    laundry: 'Laundry',
    inLaundrySuffix: ', in the laundry',
    colorsSuffix: (colors: string) => `. Colors: ${colors}`,
    ofName: (name: string) => ` of ${name}`,
    pinned: (name: string) => `${name}, chosen item`,
    change: (name: string) => `Swap ${name}`,
  },
  wearMore: {
    eyebrow: 'One more round',
    label: (name: string) => `One more round: see ideas with ${name}`,
  },
  weather: {
    automatic: 'Automatic',
    manual: 'Manual',
    manualShort: 'manual',
    pillLabel: (degrees: number, automatic: boolean, occasion: string) =>
      `Change the plan and weather. ${degrees} degrees${automatic ? '' : ', manual weather'}, ${occasion}`,
    loading: 'Checking the weather. Meanwhile, the manual one is used.',
    usingManual: (error: string) =>
      `${error || 'No recent weather.'} Using the manual weather.`,
    refreshLabel: 'Refresh weather',
    refresh: 'Refresh',
    errors: {
      network: 'Couldn’t connect to the weather service.',
      http: 'The weather service isn’t available.',
      invalid: 'The service returned incomplete weather data.',
      timeout: 'The weather took too long. Try again.',
      aborted: 'Request canceled.',
    },
  },
  context: {
    title: 'Weather and occasion',
    apply: 'Apply',
    chooseCity: 'Choose a city for automatic weather.',
    occasion: 'Occasion',
    weather: 'Weather',
    changeCity: 'Change city',
    change: 'Change',
    backup: (degrees: number, raining: boolean) =>
      `Without recent data, the manual weather is used: ${degrees}°, ${raining ? 'rain' : 'no rain'}.`,
    changeBackup: 'Change the backup manual weather',
    backupTitle: 'Manual weather, for when there’s no recent data',
  },
  city: {
    selected: 'Selected:',
    locating: 'Finding your city…',
    updateWithLocation: 'Update with my location',
    useLocation: 'Use my location',
    locationPrivacy:
      'Only to find your city. We don’t store your exact location.',
    denied: 'No location permission. Search for your city by name.',
    blocked:
      'Location is blocked for this app. Turn it on in Settings or search for your city.',
    openSettings: 'Open Settings',
    openSettingsFailed: 'Open Settings and turn on Location for this app.',
    searchByName: 'Search by name',
    search: 'Search city',
    placeholder: 'City name',
    searching: 'Searching…',
    notFound: 'We couldn’t find that city. Try another name.',
    searchFailed: 'We couldn’t search for the city.',
    failures: {
      'services-off':
        'Device location is off. Turn it on or search for your city by name.',
      position: 'We couldn’t get your location. Search for your city by name.',
      'not-found': 'We couldn’t identify your city. Search for it by name.',
      network: 'Couldn’t connect to the weather service.',
      http: 'The weather service isn’t available.',
      invalid: 'Type a city of up to 120 characters.',
      timeout: 'The weather took too long. Try again.',
      aborted: 'Request canceled.',
    },
  },
  manualWeather: {
    temperature: 'Temperature',
    lower: 'Lower the temperature',
    raise: 'Raise the temperature',
    degrees: (degrees: number) => `${degrees} degrees Celsius`,
    rain: 'Rain',
    raining: 'It’s raining',
  },
  itemForm: {
    colorsRequired: 'Choose at least one color.',
    occasionsRequired: 'Choose at least one occasion.',
    suggestedName: (category: string, colors: string[], more: boolean) =>
      `${category} · ${colors.join(' and ')}${more ? ' and more' : ''}`,
  },
  itemEditor: {
    editTitle: 'Edit item',
    saveChanges: 'Save changes',
    noOccasion: 'No occasion',
    warmth: ['Very light', 'Light', 'Warm', 'Very warm'],
    forRain: 'For rain',
    styleCount: (count: number) =>
      `${count} ${count === 1 ? 'style' : 'styles'}`,
    moreDetails: 'More details',
    usedFor: 'What do you wear it for?',
    warmthTitle: 'How warm it is',
    rainUse: 'I wear it when it rains',
    rainReady: 'Rain-ready',
    stylesTitle: 'Styles · optional',
    upToThree: 'Up to 3.',
    tooManyStyles: 'Choose up to three styles. Remove one to try another.',
    discardQuestion: 'Discard changes?',
    keepEditing: 'Keep editing',
    discard: 'Discard changes',
    delete: 'Delete item',
    deleteQuestion: (name: string) => `Delete ${name}?`,
    deleteNote: (saved: number) =>
      saved
        ? `${saved === 1 ? '1 saved outfit that uses it is' : `${saved} saved outfits that use it are`} removed too. This can’t be undone.`
        : 'This can’t be undone.',
    keepItem: 'Keep it',
    nameTitle: 'Name · optional',
    nameLabel: 'Item name, optional',
    nameHint: (suggested: string) =>
      `If you leave it empty it will be called ${suggested}`,
    namePlaceholder: 'E.g. The wedding shirt',
    available: 'Available to wear',
    availableHint: 'Turn it off if it’s in the laundry.',
    wearMore: 'I want to wear it more',
    whatIsIt: 'What is it?',
    whichColor: 'What color?',
    kindTitle: 'Type · optional',
    patternTitle: 'Pattern · optional',
    fitTitle: 'Fit · optional',
  },
  capture: {
    choosePhotos: 'Choose photos',
    batchLimit: 'Choose up to 12 photos at a time, one garment in each photo.',
    batchPosition: (current: number, total: number) =>
      `Photo ${current} of ${total}`,
    pending: 'Needs review',
    reviewed: 'Reviewed',
    reviewPhoto: 'Confirm this garment',
    removeFromBatch: 'Remove',
    name: 'Name · optional',
    suggested: 'Suggested details. Correct anything before saving.',
    reviewRemaining: (count: number) =>
      `${count} ${count === 1 ? 'photo needs' : 'photos need'} review.`,
    analyzePhotos: (count: number) =>
      count === 1 ? 'Analyze photo' : `Analyze ${count} photos`,
    analysisPrivacy: (count: number) =>
      count === 1
        ? 'Analyzing sends this photo to OpenAI to suggest the garment and its colors.'
        : `Analyzing sends the ${count} pending photos to OpenAI to suggest each garment and its colors.`,
    analysisPrivacyCloud: (count: number) =>
      `Analyzing sends ${count === 1 ? 'this photo' : `the ${count} pending photos`} to OpenRouter, which uses an Anthropic Claude model to suggest the garment and its colors. Nothing is kept after the answer. Use photos of the garment alone, without people. You’ll be asked to sign in with Apple.`,
    saveBatch: (count: number) =>
      count === 1 ? 'Save to closet' : `Save ${count} garments`,
    batchSaved: (count: number) => `${count} garments saved to your closet.`,
    hint: 'Lay it on a plain background',
    withoutPhoto: 'No photo',
    photoFailed: "We couldn't open that photo. Try another one.",
    noCamera:
      "We couldn't find a camera on this device. Choose a photo or add the garment without one.",
    allowHint:
      'Allow the camera to photograph your garment. You can also choose a photo.',
    allow: 'Allow camera',
    retake: 'Retake photo',
    photoLabel: 'Photo of the garment',
    iAm: 'What is it?',
    myColor: 'Color',
    categoryRequired: 'Choose what it is.',
    save: 'Save to closet',
    saved: 'It’s in your closet now',
    combineHint: 'Shall we see what it goes with?',
    another: 'Add another garment',
    editDetails: 'Edit details',
  },
  photo: {
    preparingPreview: 'Preparing your photo…',
    previewFailed:
      'I couldn’t display the photo. Go back and choose another one.',
    saving: 'Saving photo…',
    choose: 'Choose photo',
    take: 'Take photo',
    openSettingsFailed: 'Open Settings and turn on Camera for this app.',
    remove: 'Remove photo',
    keepBackground: 'Use the photo with its background',
    cutting: 'Removing background…',
    cut: 'Remove background',
    cutLocal: 'It happens on this phone; the photo isn’t sent.',
    analyzing: 'I’m checking the details of your garment…',
    retryAnalysis: 'Retry analysis',
    analyzeAgain: 'Analyze again',
    analyze: 'Analyze photo',
    analyzeWithAi: 'Analyze photo with AI',
    analysisPrivacy:
      'This photo will be sent to OpenAI to suggest a name, category, colors, type, pattern and fit.',
    cancelAnalysis: 'Cancel analysis',
    cameraDenied: 'Allow the camera to take a photo.',
    cameraBlocked:
      'The camera is blocked. Turn it on in Settings or choose a photo.',
    saveFailed:
      'We couldn’t save the photo. Check the permission or use a smaller image; you can also continue without a photo.',
    cutoutFailed:
      'We couldn’t remove the background. You can use the original photo.',
    analysisFailed:
      'We couldn’t analyze the photo. You can fill in the details yourself.',
    applied: 'Details applied. Check the other fields and save the item.',
    rejections: {
      multiple_garments:
        'There are several items in the photo. Use a photo of a single item.',
      unclear:
        'No single item can be made out clearly. Try another photo or fill in the details yourself.',
      not_garment:
        'We didn’t find an item of clothing in the photo. Choose another photo or fill in the details yourself.',
    },
    aiErrors: {
      configuration:
        'Analysis isn’t set up. You can fill in the item yourself.',
      image: 'Use a JPEG, PNG or WebP photo of up to 4 MiB.',
      network:
        'We couldn’t connect to the analysis. You can retry or fill in the item yourself.',
      timeout:
        'The analysis took too long. You can retry or fill in the item yourself.',
      aborted: 'Analysis canceled.',
      response:
        'The analysis returned incomplete data. Your form wasn’t changed.',
      server:
        'We couldn’t analyze the photo. You can retry or fill in the item yourself.',
    },
  },
  suggestionReview: {
    title: 'Review analysis',
    hint: 'Correct anything needed before applying it.',
    name: 'Suggested name',
    nameLabel: 'Name suggested by the analysis',
    category: 'Suggested category',
    colors: 'Suggested colors',
    kind: 'Suggested type',
    pattern: 'Suggested pattern',
    fit: 'Suggested fit',
    apply: 'Apply these details',
    nameRequired: 'Type a name.',
    invalid: 'Check the name, category and colors.',
    dismiss: 'Dismiss analysis',
  },
  builder: {
    missing: (pieces: string) => `Still to choose: ${pieces}.`,
    separates: 'Top + bottom',
    stage: (names: string) => `Your outfit: ${names}.`,
    empty: 'Your outfit, empty.',
    stageMissing: (pieces: string) => `Missing: ${pieces}.`,
    noneAvailable: 'No items available in this category yet.',
  },
  colorPicker: {
    favorite: 'I like',
    avoid: 'I’d rather avoid',
    favoriteHint: 'I use them first in your outfits.',
    avoidHint: 'I won’t suggest items in these colors.',
    tileLabel: (
      name: string,
      selected: boolean,
      inOther: boolean,
      mode: 'favorite' | 'avoid',
    ) =>
      `${name}${selected ? ', selected' : ''}${inOther ? `, currently ${mode === 'favorite' ? 'avoided' : 'a favorite'}` : ''}`,
    youAvoid: 'You avoid it',
    youLike: 'You like it',
  },
  saved: {
    title: 'Saved',
    open: (names: string) => `Open saved outfit: ${names}`,
    byYou: 'Made by you',
    saved: 'Saved',
    items: (count: number) => `${count} items`,
    empty:
      'Found an outfit you’d wear again? Tap the heart in Today and I’ll keep it here.',
  },
  styleBoard: {
    current: 'How I dress',
    currentEmpty: 'Choose your styles',
    goal: 'I want to try',
    goalEmpty: 'Choose how you want to look',
    edit: 'Edit',
    choose: 'Choose',
    full: 'Up to 3. Remove one to choose another.',
    stylePrefix: 'Style',
  },
  explore: {
    label: 'Today I’m up for something new',
    toggle: 'Something new',
    gaps: (pieces: string) =>
      `For that look you’re missing: ${pieces}. Tag your items or add some.`,
  },
  stylist: {
    title: 'Stylist',
    entry: 'Stylist · AI',
    entryEmpty: 'Ask for a look in your own words',
    ask: 'Ask',
    fromCombine: 'Ask the stylist for a look',
    lookLabel: 'What look are you after?',
    lookPlaceholder: 'For example, old money',
    examples: ['old money', 'rock', 'minimal'],
    withItem: (name: string) => `With ${name}.`,
    privacy:
      'The AI gets the name and details of your available items. No photos are sent.',
    submit: 'Ask for a look',
    pending:
      'The AI is putting your look together. It can take up to a minute.',
    cancel: 'Cancel',
    fromAi: 'From the AI',
    haveIt: 'You already have',
    looks: 'Looks with your clothes',
    noLooks: 'None of the AI’s outfits passed your closet’s rules.',
    missing: 'You’re missing',
    missingHint: 'Not in your closet. Just an idea.',
    missingItem: (category: string, description: string) =>
      `${category}, not in your closet: ${description}`,
    problems: {
      'invalid-look': 'Write the look you’re after, in 60 characters or fewer.',
      'anchor-unavailable':
        'This item isn’t available or has a color you avoid, so it can’t go in the look.',
      'too-few-garments':
        'You need at least 2 available items to ask for a look.',
    },
    errors: {
      configuration:
        'The stylist isn’t set up in this build. Nothing was sent.',
      'invalid-input': 'The request couldn’t be prepared. Nothing was sent.',
      'not-configured': 'The stylist isn’t active on the local server.',
      'rate-limited':
        'The request limit was reached. Wait a moment and try again.',
      timeout: 'The stylist took too long. You can try again.',
      aborted: 'Request cancelled.',
      network:
        'We couldn’t reach the stylist. Check that the local server is running.',
      response: 'The stylist sent an invalid answer. You can try again.',
      server: 'The server refused the request. You can try again.',
      empty: 'The answer had nothing useful. You can try again.',
    },
  },
  styleGoal: {
    colorTest: 'Color analysis',
    title: 'Change my style',
    wantMore: 'I’d like to look more…',
    toneTitle: 'Your color analysis · optional',
    testHint:
      'Compare colors next to your face. Your photo never leaves the phone.',
    repeatTest: 'Repeat the test',
    takeTest: 'Take the test',
    removeResult: 'Remove result',
    yourColors: 'Your colors',
    yourColorsHint: 'The ones you choose are added to your favorites.',
  },
  colorTest: {
    introSay: 'Let’s compare colors next to your face.',
    introTitle: 'Your color analysis',
    steps: (count: number) => `It’s ${count} quick comparisons.`,
    tips: [
      'Natural light, facing a window.',
      'No filters and little makeup.',
      'Come close: let your face fill the photo, with your hair pulled back.',
    ],
    privacy: 'Your photo never leaves the phone and isn’t saved.',
    takeSelfie: 'Take a selfie',
    choosePhoto: 'Choose a photo',
    resultSay: 'Based on what you chose, you are…',
    lowConfidence: 'It was very close. If you can, repeat it in better light.',
    simulation:
      'It’s a simulation: it depends on the light, the photo and your screen.',
    useColors: 'Use my colors',
    rounds: ['First, temperature', 'Now, intensity', 'Final adjustment'],
    question: 'Which one makes your skin look more even?',
    questionHint:
      'Look at dark circles, shadows and redness. Tap your favorite.',
    left: 'left',
    right: 'right',
    chooseSide: (side: string, name: string) => `Choose ${side}: ${name}`,
    tie: 'I can’t tell the difference',
    cameraDenied: 'Allow the camera to take your selfie.',
    photoFailed: 'We couldn’t open that photo. Try another one.',
  },
  tones: {
    'spring-light': {
      label: 'Light Spring',
      description: 'Warm, luminous and soft colors.',
    },
    'spring-bright': {
      label: 'Bright Spring',
      description: 'Warm, vivid and cheerful colors.',
    },
    'summer-light': {
      label: 'Light Summer',
      description: 'Cool, light and delicate colors.',
    },
    'summer-mute': {
      label: 'Soft Summer',
      description: 'Cool, grayish and calm colors.',
    },
    'autumn-mute': {
      label: 'Soft Autumn',
      description: 'Warm, earthy and muted colors.',
    },
    'autumn-deep': {
      label: 'Deep Autumn',
      description: 'Warm, intense and dark colors.',
    },
    'winter-bright': {
      label: 'Bright Winter',
      description: 'Cool, pure and high-contrast colors.',
    },
    'winter-deep': {
      label: 'Deep Winter',
      description: 'Cool, dark and elegant colors.',
    },
  },
  drapes: {
    coral: 'Coral',
    fuchsia: 'Fuchsia',
    gold: 'Gold',
    silver: 'Silver',
    olive: 'Olive',
    teal: 'Teal',
    peach: 'Peach',
    terracotta: 'Terracotta',
    'apple-green': 'Apple green',
    moss: 'Moss',
    turquoise: 'Turquoise',
    petrol: 'Petrol',
    lavender: 'Lavender',
    violet: 'Violet',
    'dusty-pink': 'Dusty pink',
    magenta: 'Magenta',
    'gray-blue': 'Gray blue',
    'royal-blue': 'Royal blue',
    apricot: 'Apricot',
    'bright-orange': 'Bright orange',
    'soft-green': 'Soft green',
    'bright-green': 'Bright green',
    vanilla: 'Vanilla',
    'bright-yellow': 'Bright yellow',
    'light-lilac': 'Light lilac',
    'gray-mauve': 'Gray mauve',
    'pale-blue': 'Pale blue',
    'smoke-blue': 'Smoke blue',
    'pale-pink': 'Pale pink',
    'old-rose': 'Old rose',
    camel: 'Camel',
    chocolate: 'Chocolate',
    sage: 'Sage',
    'forest-green': 'Forest green',
    'soft-tile': 'Soft brick',
    'burnt-wine': 'Burnt wine',
    'bright-fuchsia': 'Bright fuchsia',
    'cool-wine': 'Cool wine',
    'electric-blue': 'Electric blue',
    navy: 'Navy',
    emerald: 'Emerald',
    pine: 'Pine',
  },
  tryOn: {
    waitingPart: (name: string) => `Trying on ${name.toLowerCase()}…`,
    waitingSteps: [
      'Fixing the details…',
      'Adjusting the mirror light…',
      'One last look…',
    ],
    seeFirst: 'See the first one',
    startTitle: 'What are you trying on today?',
    autoLook: 'Tenue puts an outfit together',
    changeMyPhoto: 'Change my photo',
    photoSaved:
      'Your photo is kept only on this phone. You can delete it in Settings.',
    autoNone:
      'To put a look together I need photos of a top and a bottom, or of a dress.',
    pickMine: 'I pick my clothes',
    lookName: (index: number) => `Look ${index}`,
    addLook: 'Add another look',
    slots: { top: 'Top', bottom: 'Bottom', shoes: 'Shoes', layer: 'Layer' },
    optional: 'optional',
    included: 'Included',
    chooseSlot: (part: string) => `Choose ${part.toLowerCase()}`,
    tryLooks: (count: number) =>
      count === 1 ? 'Try this look' : `Try ${count} looks`,
    noneForSlot:
      'You have no photographed clothes for this part yet. You can photograph one.',
    continueLook: 'Change another garment on this look',
    currentBase: 'Current base',
    usingResult: 'Continuing from the result you chose.',
    resetBase: 'Return to my original photo',
    compareHint:
      'Each option is tried separately. You can then change more garments on a result.',
    allCategories: 'All',
    cropPhoto: 'Adjust framing',
    cropHint:
      'Zoom and move the photo to leave out the frame. Keep your whole body visible.',
    cropApply: 'Use this framing',
    cropCancel: 'Keep photo',
    cropReset: 'Reset',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    moveLeft: 'Move framing left',
    moveRight: 'Move framing right',
    moveUp: 'Move framing up',
    moveDown: 'Move framing down',
    cropFailed:
      'We could not crop the photo. Your previous photo is still here.',
    carousel: 'Carousel',
    mirror: 'Mirror',
    previousLayer: 'Previous view',
    nextLayer: 'Next view',
    seeGenerated: 'View AI example',
    generatedExample: 'AI example',
    seeExample: 'See fitting room demo',
    example: 'Demo',
    original: 'Original photo',
    denim: 'Denim jacket',
    blazer: 'Black blazer',
    play: 'Play preview',
    pause: 'Pause',
    mirrorHint: 'Swipe across the torso or use the arrows.',
    carouselHint: 'Tap a thumbnail or swipe the photo.',
    title: 'Fitting room',
    cardHint: 'See how it looks on you',
    cardWhich: 'Which one today?',
    cardQuestion: (first: string, second: string) => `${first} or ${second}?`,
    cardLabel: 'Open the fitting room',
    seeOnMe: 'See it on me',
    welcomeAction: 'Try it with my clothes',
    photoTitle: 'Your photo',
    photoSay: 'Find good light and make sure your whole body is in view.',
    photoFrame: 'Head to toe',
    choosePhoto: 'Choose from my photos',
    photoPrivacy:
      'Your photo stays on this phone until you send it. Use one where you are the only person.',
    usePhoto: 'Use this photo',
    changePhoto: 'Change photo',
    personLabel: 'Your photo',
    pickTitle: 'Pick up to two',
    pickCount: (count: number, max: number) => `${count} of ${max}`,
    noGarments:
      'Photograph a garment to try it. It’s only used for this try-on; it isn’t added to your closet.',
    addGarment: 'Another',
    photographGarment: 'Photograph another garment',
    sessionGarment: (count: number) =>
      count > 1 ? `Try-on garment ${count}` : 'Try-on garment',
    selectGarment: (name: string) => `Try ${name}`,
    pickFirst: 'Pick a garment',
    tryOne: 'Try this one',
    tryBoth: 'Try both',
    confirmTitle: (count: number) => `Send these ${count} photos?`,
    confirmBody: (processors: readonly string[], days: number) =>
      `To make the picture, they go to ${processors.join(' and ')}, artificial intelligence services. ${
        days
          ? `They may keep them for up to ${days} days.`
          : 'They don’t keep them after answering.'
      } Your closet stays only on this phone, and these photos are deleted from it when you close the fitting room.`,
    send: 'Send and try on',
    notNow: 'Not now',
    simulatedTitle: 'Test mode',
    simulatedBody:
      'Nothing leaves this phone. You’ll see a simulation, not a generated picture.',
    simulatedSend: 'Simulate result',
    serverSimulatedBody:
      'The photos go to the app’s server, which neither keeps nor forwards them. You’ll see your own photo, not a generated picture.',
    signInNeeded: 'To make the picture, you need to sign in.',
    signInFailed: 'Signing in didn’t work. Try again.',
    waitingSay: 'Getting your preview ready…',
    generating: 'Trying on…',
    generatingHint: 'It can take about a minute.',
    progress: (ready: number, total: number) => `${ready} of ${total} ready`,
    ready: 'Ready',
    cancel: 'Cancel',
    errors: {
      'not-configured': 'The fitting room isn’t available in this version.',
      image:
        'We couldn’t read one of the photos. Choose another and try again.',
      quota:
        'You’ve reached the try-on limit for now. Your closet works as usual.',
      rejected: 'We couldn’t make a picture from this photo. Try another one.',
      timeout: 'It took too long. You can try again.',
      network: 'No connection. Check your network and try again.',
      aborted: 'Try-on cancelled.',
      response: 'We got a result we couldn’t use. Try again.',
      server: 'We couldn’t make the picture. Try again later.',
      auth: 'Your session ended. Sign in again.',
      lost: 'The picture was made but didn’t arrive. Try again.',
    },
    approximate: 'Approximate view',
    simulated: 'Simulation',
    fitNote:
      'Compare color and style. Fit and size only show with the item on.',
    myPhoto: 'My photo',
    another: 'Try another',
    sideBySide: 'Side by side',
    oneByOne: 'One at a time',
    holdOriginal: 'Hold to see original',
    wearThis: 'Style this piece',
    viewing: (name: string) => `Viewing: ${name}`,
    resultLabel: (name: string) => `Approximate view with ${name}`,
    simulatedLabel: (name: string) =>
      `Simulation: ${name} over your photo, no picture generated`,
  },
  onboarding: {
    welcomeTitle: 'So glad you’re here.',
    welcome:
      'I’m Tenue. I help you decide what to wear with the clothes you already have.',
    welcomeSoon: '(And soon, much more. Ghost’s honor.)',
    welcomeStart: 'Get started',
    welcomePrivacy: 'No account. Your data stays on your phone.',
    welcomePrivacyTryOn:
      'Your closet needs no account. Your photos only leave if you send them from the fitting room.',
    nameSay: 'Before we open your closet, let’s get to know each other.',
    nameTitle: 'What should I call you?',
    nameLabel: 'Your name, optional',
    namePlaceholder: 'Your name · optional',
    nameHint: 'You’ll see it on Today, next to the date.',
    themeSay: (name: string) =>
      name
        ? `Nice to meet you, ${name}. Now choose how I look.`
        : 'Nice to meet you. Now choose how I look.',
    themeTitle: 'Choose a theme',
    themeHint: 'You can change it anytime in Settings.',
    routineSay: 'I’d like to get to know your routine a little.',
    routineTitle: 'What does a normal week look like?',
    routineHint: 'Pick as many as you like.',
    routineNext: 'That’s my week',
    routineContinue: 'Continue',
    colorsSay: 'Almost there. Which colors do you like?',
    colorsTitle: 'Your colors',
    startSay: (name: string) =>
      name ? `All set, ${name}. One last step.` : 'All set. One last step.',
    startWith: 'Which clothes do we start with?',
    ownClothes: 'With my clothes',
    ownClothesBadge: 'Recommended',
    ownClothesHint:
      'Your closet with superpowers: snap your clothes and I’ll pair them up. Two pieces already make an outfit.',
    ownClothesGo: 'Let the magic begin →',
    demoClothes: 'With the example closet',
    demoClothesHint:
      'Try the app with sample clothes and remove them whenever you like.',
    editSay: 'Everything is saved. Your clothes stay where they are.',
    done: 'Done!',
    closeLabel: 'Close personalization',
    stepLabel: (step: number, total: number) => `Step ${step} of ${total}`,
    later: 'I’ll do it later',
    next: [
      'Let’s continue',
      'I like this one',
      'Now the colors',
      'Let’s continue',
    ],
  },
};
