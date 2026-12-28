const { CATEGORY_SLUGS } = require('../config/constants');

const cleanString = (value, maxLength) => {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/[\u0000-\u001F\u007F]/g, '').slice(0, maxLength);
};

const validateSparePartInput = (body, partial = false) => {
  const errors = [];
  const value = {};

  const has = (field) => Object.prototype.hasOwnProperty.call(body, field);

  if (!partial || has('name')) {
    const name = cleanString(body.name, 180);
    if (name.length < 2) errors.push('Spare-part name must be at least 2 characters.');
    else value.name = name;
  }

  if (!partial || has('description')) {
    const description = cleanString(body.description, 4000);
    if (description.length < 5) errors.push('Description must be at least 5 characters.');
    else value.description = description;
  }

  if (!partial || has('applianceCategory')) {
    const category = cleanString(body.applianceCategory, 40);
    if (!CATEGORY_SLUGS.includes(category)) {
      errors.push('Appliance category must be washing-machine, refrigerator, or ac.');
    } else value.applianceCategory = category;
  }

  if (has('compatibleBrand')) value.compatibleBrand = cleanString(body.compatibleBrand, 120);
  if (has('compatibleModel')) value.compatibleModel = cleanString(body.compatibleModel, 180);

  if (has('condition')) {
    const condition = cleanString(body.condition, 80);
    const allowed = ['', 'New', 'Refurbished', 'Used - Good', 'Used - Fair'];
    if (!allowed.includes(condition)) errors.push('Invalid condition value.');
    else value.condition = condition;
  }

  if (!partial || has('availabilityCount')) {
    const raw = body.availabilityCount;
    const count = raw === '' || raw === undefined ? 0 : Number(raw);
    if (!Number.isInteger(count) || count < 0 || count > 100000) {
      errors.push('Availability count must be a whole number between 0 and 100000.');
    } else value.availabilityCount = count;
  }

  return { value, errors };
};

const validateReviewInput = (body) => {
  const errors = [];
  const customerName = cleanString(body.customerName, 100);
  const comment = cleanString(body.comment, 1500);
  const rating = Number(body.rating);

  if (customerName.length < 2) errors.push('Name must be at least 2 characters.');
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.push('Rating must be between 1 and 5.');
  if (comment.length < 3) errors.push('Review must be at least 3 characters.');

  return { value: { customerName, rating, comment }, errors };
};

const makeSlug = (name) => {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
  const suffix = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  return `${base || 'spare-part'}-${suffix}`;
};

module.exports = { validateSparePartInput, validateReviewInput, makeSlug, cleanString };
