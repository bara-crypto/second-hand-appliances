const express = require('express');
const {
  listSpareParts,
  getCategories,
  getBrands,
  getSparePart,
  createSparePart,
  updateSparePart,
  updateAvailability,
  removeSparePartImage,
  deleteSparePart,
} = require('../controllers/sparePartController');
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', listSpareParts);
router.get('/categories', getCategories);
router.get('/brands', getBrands);
router.get('/:id', getSparePart);

router.post('/', protect, upload.array('images', 10), createSparePart);
router.put('/:id', protect, upload.array('images', 10), updateSparePart);
router.patch('/:id/availability', protect, updateAvailability);
router.delete('/:id/images/:imageId', protect, removeSparePartImage);
router.delete('/:id', protect, deleteSparePart);

module.exports = router;
