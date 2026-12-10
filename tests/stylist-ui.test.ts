import assert from 'node:assert/strict';
import test from 'node:test';
import {
  EMPTY_STYLE_GOAL,
  createDefaultContext,
  resolveStylistProposal,
  type Category,
  type RecommendationContext,
  type WardrobeItem,
} from '../src/domain';
import { STYLIST_ERROR_CODES } from '../src/ai/stylist';
import {
  buildStylistRequest,
  type StylistOutput,
} from '../src/ai/stylistContract';
import {
  currentState,
  goalWithLook,
  stylistMessage,
  stylistRequestKey,
  stylistView,
  type StylistState,
} from '../src/components/stylist/stylistView';
import { en } from '../src/i18n/en';
import { es } from '../src/i18n/es';

const NOW = '2026-11-14T16:00:00.000Z';
const context: RecommendationContext = createDefaultContext(NOW);

function item(
  id: string,
  category: Category,
  extra: Partial<WardrobeItem> = {},
): WardrobeItem {
  return {
    id,
    name: `Prenda ${id}`,
    category,
    colors: ['negro'],
    occasions: ['casual'],
    warmth: 1,
    rainReady: false,
    available: true,
    ...extra,
  };
}

const closet = [
  item('top-1', 'top'),
  item('bottom-1', 'bottom'),
  item('shoes-1', 'shoes'),
  item('top-2', 'top', { colors: ['blanco'] }),
];

const key = (
  wardrobe: WardrobeItem[],
  look = 'old money',
  extra: { anchorId?: string; context?: RecommendationContext } = {},
) =>
  stylistRequestKey(
    buildStylistRequest(wardrobe, extra.context ?? context, {
      look,
      language: 'es',
      anchorId: extra.anchorId,
    }),
    look,
  );

test('an answer belongs to what was sent: closet, context, look and fixed garment', () => {
  const base = key(closet);
  assert.equal(key(closet, '  old money '), base, 'trimming is not a change');
  assert.notEqual(key(closet, 'rock'), base);
  assert.notEqual(key(closet, 'old money', { anchorId: 'top-1' }), base);
  assert.notEqual(
    key(closet, 'old money', {
      context: { ...context, occasion: 'formal' },
    }),
    base,
  );
  assert.notEqual(
    key(closet, 'old money', { context: { ...context, raining: true } }),
    base,
  );
  // A garment put in the laundry or given an excluded color is no longer sent.
  const laundry = closet.map((value) =>
    value.id === 'top-2' ? { ...value, available: false } : value,
  );
  assert.notEqual(key(laundry), base);
  assert.notEqual(
    key(closet, 'old money', {
      context: { ...context, excludedColors: ['blanco'] },
    }),
    base,
  );
  // Same attributes under another id would point an index at another garment.
  const renamedId = closet.map((value) =>
    value.id === 'top-2' ? { ...value, id: 'top-3' } : value,
  );
  assert.notEqual(key(renamedId), base);
  // A new photo does not change what the stylist sees.
  const photo = closet.map((value) =>
    value.id === 'top-1' ? { ...value, photoUri: 'file:///x.jpg' } : value,
  );
  assert.equal(key(photo), base);
});

test('a state from another key reads as idle, so a late answer is never shown', () => {
  const output: StylistOutput = {
    summary: 'Base sobria.',
    keyGarments: [0],
    looks: [],
    missing: [],
  };
  const ready: StylistState = {
    status: 'ready',
    key: key(closet),
    nonce: 1,
    output,
  };
  assert.equal(currentState(ready, key(closet)), ready);
  assert.deepEqual(currentState(ready, key(closet, 'rock')), {
    status: 'idle',
  });
});

test('the sheet shows looks, a partial answer or an error, never an empty success', () => {
  const built = buildStylistRequest(closet, context, {
    look: 'old money',
    language: 'es',
  });
  assert.equal(built.status, 'ready');
  if (built.status !== 'ready') return;
  const state = (output: StylistOutput): StylistState => ({
    status: 'ready',
    key: 'k',
    nonce: 1,
    output,
  });
  const top = built.garments.findIndex((value) => value.id === 'top-1');
  const bottom = built.garments.findIndex((value) => value.id === 'bottom-1');
  const shoes = built.garments.findIndex((value) => value.id === 'shoes-1');
  const resolve = (output: StylistOutput) =>
    stylistView(
      state(output),
      resolveStylistProposal(output, built.garments, context),
    );

  const full = resolve({
    summary: 'Base sobria.',
    keyGarments: [top],
    looks: [{ items: [top, bottom, shoes], note: 'Mete la playera.' }],
    missing: [],
  });
  assert.equal(full.kind, 'answer');
  assert.equal(full.kind === 'answer' && full.noLooks, false);

  // The only look lacks a bottom: the rules drop it, but the summary and the missing piece stay.
  const partial = resolve({
    summary: 'Te falta una parte de abajo formal.',
    keyGarments: [],
    looks: [{ items: [top, shoes], note: 'Sin parte de abajo.' }],
    missing: [{ category: 'bottom', description: 'Pantalón de vestir' }],
  });
  assert.equal(partial.kind, 'answer');
  assert.equal(partial.kind === 'answer' && partial.noLooks, true);
  assert.equal(partial.kind === 'answer' && partial.result.missing.length, 1);

  assert.deepEqual(
    stylistView(
      state({ summary: ' ', keyGarments: [], looks: [], missing: [] }),
      {
        summary: '',
        keyItems: [],
        looks: [],
        missing: [],
      },
    ),
    { kind: 'error', code: 'empty' },
  );
  assert.deepEqual(stylistView({ status: 'idle' }), { kind: 'idle' });
  assert.deepEqual(
    stylistView({ status: 'failed', key: 'k', nonce: 1, code: 'timeout' }),
    { kind: 'error', code: 'timeout' },
  );
});

test('every error code and request problem has its own message in both languages', () => {
  const problems = [
    'invalid-look',
    'anchor-unavailable',
    'too-few-garments',
  ] as const;
  for (const t of [es, en]) {
    const said = new Set<string>();
    for (const code of [...STYLIST_ERROR_CODES, 'empty' as const]) {
      const message = stylistMessage(t, { kind: 'error', code });
      assert.match(message, /\.$/, `${code} is not a sentence`);
      said.add(message);
    }
    for (const problem of problems) {
      const message = stylistMessage(t, { kind: 'problem', problem });
      assert.match(message, /\.$/);
      said.add(message);
    }
    assert.equal(said.size, STYLIST_ERROR_CODES.length + 1 + problems.length);
  }
});

test('asking for a look stores only the look and keeps the rest of the goal', () => {
  const goal = {
    targetStyleIds: ['classic' as const],
    exploring: true,
    colorTone: 'winter-deep' as const,
  };
  assert.deepEqual(goalWithLook(goal, '  old money '), {
    ...goal,
    look: 'old money',
  });
  assert.deepEqual(goalWithLook(undefined, 'rock'), {
    ...EMPTY_STYLE_GOAL,
    look: 'rock',
  });
  assert.equal(goalWithLook({ ...goal, look: 'rock' }, 'rock '), undefined);
  assert.equal(goalWithLook(goal, '   '), undefined);
  assert.equal(goalWithLook(goal, 'a'.repeat(61)), undefined);
  assert.equal(goalWithLook(goal, 'old\nmoney'), undefined);
});
