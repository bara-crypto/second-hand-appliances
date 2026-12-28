const { validateSparePartInput, validateReviewInput, makeSlug } = require('../utils/validation');

describe('validation helpers', () => {
  test('accepts valid spare part input', () => {
    const result = validateSparePartInput({
      name: '  Wash Motor  ',
      description: 'Working wash motor for top load machines',
      applianceCategory: 'washing-machine',
      compatibleBrand: 'LG',
      compatibleModel: 'T70',
      condition: 'Used - Good',
      availabilityCount: '3',
    });
    expect(result.errors).toEqual([]);
    expect(result.value.name).toBe('Wash Motor');
    expect(result.value.availabilityCount).toBe(3);
  });

  test('rejects negative availability and invalid categories', () => {
    const result = validateSparePartInput({
      name: 'Bad Part',
      description: 'A description that is long enough',
      applianceCategory: 'microwave',
      availabilityCount: -1,
    });
    expect(result.errors.length).toBe(2);
  });

  test('validates review ratings and comment length', () => {
    expect(validateReviewInput({ customerName: 'Ravi', rating: 6, comment: 'ok' }).errors.length).toBe(2);
    expect(validateReviewInput({ customerName: 'Ravi', rating: 5, comment: 'Great condition' }).errors).toEqual([]);
  });

  test('creates url-safe slugs', () => {
    expect(makeSlug('Samsung Wash Motor!')).toMatch(/^samsung-wash-motor-[a-z0-9]+$/);
  });
});
