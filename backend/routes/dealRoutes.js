const express = require('express');
const router = express.Router();
const { getDeals, createDeal, updateDeal, deleteDeal, getPipelineStats } = require('../controllers/dealController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .get(getDeals)
  .post(createDeal);

router.get('/pipeline-stats', getPipelineStats);

router.route('/:id')
  .put(updateDeal)
  .delete(deleteDeal);

module.exports = router;
