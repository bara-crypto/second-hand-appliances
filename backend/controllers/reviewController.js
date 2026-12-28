const SparePart = require('../models/SparePart');
const Review = require('../models/Review');
const { validateReviewInput } = require('../utils/validation');

const getReviewsForSparePart = async (req, res) => {
  const sparePartId = req.params.sparePartId || req.query.sparePartId;
  const part = await SparePart.findById(sparePartId).select('name');
  if (!part) return res.status(404).json({ success: false, message: 'Spare part not found.' });

  const reviews = await Review.find({ sparePartId: part._id, status: 'approved' }).sort({ createdAt: -1 });
  const ratingStats = await Review.aggregate([
    { $match: { sparePartId: part._id, status: 'approved' } },
    { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  res.json({
    success: true,
    data: reviews,
    stats: {
      averageRating: ratingStats[0] ? Math.round(ratingStats[0].average * 10) / 10 : null,
      totalReviews: ratingStats[0]?.count || 0,
    },
  });
};

const createReview = async (req, res) => {
  const part = await SparePart.findById(req.params.sparePartId).select('name');
  if (!part) return res.status(404).json({ success: false, message: 'Spare part not found.' });

  const { value, errors } = validateReviewInput(req.body);
  if (errors.length) {
    return res.status(400).json({ success: false, message: errors.join(' ') });
  }

  const review = await Review.create({ ...value, sparePartId: part._id });
  res.status(201).json({ success: true, message: 'Review submitted.', data: review });
};

const listAllReviews = async (req, res) => {
  const status = typeof req.query.status === 'string' ? req.query.status : '';
  const filter = ['approved', 'pending', 'rejected'].includes(status) ? { status } : {};
  const reviews = await Review.find(filter)
    .populate('sparePartId', 'name applianceCategory')
    .sort({ createdAt: -1 })
    .limit(200);
  res.json({ success: true, data: reviews });
};

const moderateReview = async (req, res) => {
  const { status } = req.body;
  if (!['approved', 'pending', 'rejected'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Status must be approved, pending, or rejected.' });
  }

  const review = await Review.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!review) return res.status(404).json({ success: false, message: 'Review not found.' });
  res.json({ success: true, message: 'Review status updated.', data: review });
};

const deleteReview = async (req, res) => {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) return res.status(404).json({ success: false, message: 'Review not found.' });
  res.json({ success: true, message: 'Review deleted.' });
};

module.exports = { getReviewsForSparePart, createReview, listAllReviews, moderateReview, deleteReview };
