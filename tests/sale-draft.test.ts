import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reviewSaleDraft, type SaleDraftInput } from '../src/domain/saleDraft';
const input: SaleDraftInput = {
  photo: true,
  size: ' M ',
  brand: ' ',
  condition: 'worn',
  defect: ' Puños desgastados ',
  price: '350,50',
};
test('preview projects only reviewed public fields', () => {
  const source = {
    ...input,
    privatePhoto: 'private://photo',
    history: ['today'],
  };
  assert.deepEqual(reviewSaleDraft(source), {
    size: 'M',
    condition: 'worn',
    defect: 'Puños desgastados',
    priceMxn: '350.50',
  });
  assert.equal(source.size, ' M ');
});
test('rejects missing explicit example choice, required details and invalid prices', () => {
  for (const patch of [
    { photo: false },
    { size: ' ' },
    { defect: ' ' },
    { condition: undefined },
    ...['0', '-4', '1e3', 'Infinity', '350.222', '100001'].map((price) => ({
      price,
    })),
  ])
    assert.equal(reviewSaleDraft({ ...input, ...patch }), undefined);
});
test('good condition permits an explicit review without defect description', () => {
  assert.equal(
    reviewSaleDraft({ ...input, condition: 'good', defect: '' })?.defect,
    '',
  );
});
test('optional flat measurements reject invalid values and preserve approved fields', () => {
  for (const widthCm of ['0', '-1', '201', '1e2'])
    assert.equal(reviewSaleDraft({ ...input, widthCm }), undefined);
  assert.equal(
    reviewSaleDraft({ ...input, widthCm: '54,5', lengthCm: '62' })?.widthCm,
    '54,5',
  );
});
