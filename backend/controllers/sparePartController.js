const mongoose = require('mongoose');
const SparePart = require('../models/SparePart');
const Review = require('../models/Review');
const { APPLIANCE_CATEGORIES, CATEGORY_SLUGS } = require('../config/constants');
const { validateSparePartInput, makeSlug } = require('../utils/validation');
const { serializeSparePart } = require('../utils/serialize');
const { uploadImageToImgbb, deleteImgbbImage } = require('../utils/imgbb');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const SORT_OPTIONS = {
  'availability-desc': { availabilityCount: -1, createdAt: -1 },
  'availability-asc': { availabilityCount: 1, createdAt: -1 },
  'name-asc': { name: 1 },
  'name-desc': { name: -1 },
  recent: { createdAt: -1 },
};

const listSpareParts = async (req, res) => {
  const query = {};

  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 120) : '';
  if (q) {
    const regex = new RegExp(escapeRegex(q), 'i');
    query.$or = [
      { name: regex },
      { description: regex },
      { applianceCategory: regex },
      { compatibleBrand: regex },
      { compatibleModel: regex },
      { condition: regex },
    ];
  }

  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  if (category && category !== 'all') {
    if (!CATEGORY_SLUGS.includes(category)) {
      return res.status(400).json({ success: false, message: 'Invalid appliance category filter.' });
    }
    query.applianceCategory = category;
  }

  const availability = typeof req.query.availability === 'string' ? req.query.availability.trim() : '';
  if (availability === 'available') query.availabilityCount = { $gt: 0 };
  else if (availability === 'out-of-stock') query.availabilityCount = 0;
  else if (availability && availability !== 'all') {
    return res.status(400).json({ success: false, message: 'Invalid availability filter.' });
  }

  const condition = typeof req.query.condition === 'string' ? req.query.condition.trim() : '';
  if (condition && condition !== 'all') query.condition = condition;

  const brand = typeof req.query.brand === 'string' ? req.query.brand.trim() : '';
  if (brand && brand !== 'all') {
    query.compatibleBrand = new RegExp(escapeRegex(brand), 'i');
  }

  const sortKey = typeof req.query.sort === 'string' ? req.query.sort : 'recent';
  const sort = SORT_OPTIONS[sortKey] || SORT_OPTIONS.recent;

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));
  const skip = (page - 1) * limit;

  const [parts, total] = await Promise.all([
    SparePart.find(query).sort(sort).skip(skip).limit(limit),
    SparePart.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: parts.map((part) => serializeSparePart(part, req)),
    pagination: { total, page, limit, pages: Math.ceil(total / limit) },
  });
};

const getCategories = async (req, res) => {
  const counts = await SparePart.aggregate([
    { $group: { _id: '$applianceCategory', count: { $sum: 1 }, available: { $sum: { $cond: [{ $gt: ['$availabilityCount', 0] }, 1, 0] } } } },
  ]);
  const map = new Map(counts.map((item) => [item._id, item]));

  res.json({
    success: true,
    data: APPLIANCE_CATEGORIES.map((category) => ({
      ...category,
      count: map.get(category.slug)?.count || 0,
      availableCount: map.get(category.slug)?.available || 0,
    })),
  });
};

const getBrands = async (req, res) => {
  const brands = await SparePart.distinct('compatibleBrand', { compatibleBrand: { $ne: '' } });
  res.json({ success: true, data: brands.sort((a, b) => a.localeCompare(b)) });
};

const getSparePart = async (req, res) => {
  const { id } = req.params;
  let part = null;

  if (mongoose.Types.ObjectId.isValid(id)) {
    part = await SparePart.findById(id);
  }
  if (!part) {
    part = await SparePart.findOne({ slug: id.toLowerCase() });
  }
  if (!part) {
    return res.status(404).json({ success: false, message: 'Spare part not found.' });
  }

  res.json({ success: true, data: serializeSparePart(part, req) });
};

const uploadImages = async (files = [], alt = '') => {
  const uploaded = [];
  for (const file of files) {
    try {
      const image = await uploadImageToImgbb(file, { alt, filename: file.originalname });
      uploaded.push({ ...image, provider: 'imgbb' });
    } catch (error) {
      await Promise.allSettled(uploaded.map((image) => deleteImgbbImage(image.deleteUrl)));
      throw error;
    }
  }
  return uploaded;
};

const createSparePart = async (req, res) => {
  const { value, errors } = validateSparePartInput(req.body);
  if (errors.length) {
    return res.status(400).json({ success: false, message: errors.join(' ') });
  }

  const images = await uploadImages(req.files, value.name);
  try {
    const part = await SparePart.create({ ...value, slug: makeSlug(value.name), images });
    res.status(201).json({ success: true, message: 'Spare part created.', data: serializeSparePart(part, req) });
  } catch (error) {
    await Promise.allSettled(images.map((image) => deleteImgbbImage(image.deleteUrl)));
    throw error;
  }
};

const updateSparePart = async (req, res) => {
  const { value, errors } = validateSparePartInput(req.body, true);
  if (errors.length) {
    return res.status(400).json({ success: false, message: errors.join(' ') });
  }

  const part = await SparePart.findById(req.params.id);
  if (!part) {
    return res.status(404).json({ success: false, message: 'Spare part not found.' });
  }

  const images = await uploadImages(req.files, value.name || part.name);
  Object.assign(part, value, { images: [...part.images, ...images] });
  try {
    await part.save();
  } catch (error) {
    await Promise.allSettled(images.map((image) => deleteImgbbImage(image.deleteUrl)));
    throw error;
  }
  res.json({ success: true, message: 'Spare part updated.', data: serializeSparePart(part, req) });
};

const updateAvailability = async (req, res) => {
  const count = Number(req.body.availabilityCount);
  if (!Number.isInteger(count) || count < 0 || count > 100000) {
    return res.status(400).json({ success: false, message: 'Availability count must be a whole number between 0 and 100000.' });
  }

  const part = await SparePart.findById(req.params.id);
  if (!part) return res.status(404).json({ success: false, message: 'Spare part not found.' });

  part.availabilityCount = count;
  await part.save();
  res.json({ success: true, message: 'Availability updated.', data: serializeSparePart(part, req) });
};

const removeSparePartImage = async (req, res) => {
  const part = await SparePart.findById(req.params.id);
  if (!part) return res.status(404).json({ success: false, message: 'Spare part not found.' });

  const image = part.images.id(req.params.imageId);
  if (!image) return res.status(404).json({ success: false, message: 'Image not found on this spare part.' });

  part.images.pull(req.params.imageId);
  await part.save();
  if (image.deleteUrl) {
    await deleteImgbbImage(image.deleteUrl);
  }

  res.json({ success: true, message: 'Image removed.', data: serializeSparePart(part, req) });
};

const deleteSparePart = async (req, res) => {
  const part = await SparePart.findById(req.params.id);
  if (!part) return res.status(404).json({ success: false, message: 'Spare part not found.' });

  const images = [...part.images];
  await Review.deleteMany({ sparePartId: part._id });
  await part.deleteOne();
  await Promise.allSettled(images.map((image) => deleteImgbbImage(image.deleteUrl)));

  res.json({ success: true, message: 'Spare part deleted.' });
};

module.exports = {
  listSpareParts,
  getCategories,
  getBrands,
  getSparePart,
  createSparePart,
  updateSparePart,
  updateAvailability,
  removeSparePartImage,
  deleteSparePart,
};
