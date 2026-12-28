const express = require('express');
const {
  getReviewsForSparePart,
  createReview,
  listAllReviews,
  moderateReview,
  deleteReview,
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, listAllReviews);
router.get('/spare-parts/:sparePartId', getReviewsForSparePart);
router.post('/spare-parts/:sparePartId', createReview);
router.patch('/:id', protect, moderateReview);
router.delete('/:id', protect, deleteReview);

module.exports = router;
