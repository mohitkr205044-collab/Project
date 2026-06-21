const express = require('express');
const router = express.Router();
const { getUsers, updateUser, getAuditLogs, getCRMSettings, updateCRMSettings } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

// Settings can be read by anyone authenticated, but modified only by Admin
router.route('/settings')
  .get(getCRMSettings)
  .put(authorize('Admin'), updateCRMSettings);

// Admin-only management routes
router.use(authorize('Admin'));

router.get('/', getUsers);
router.put('/:id', updateUser);
router.get('/audit-logs', getAuditLogs);

module.exports = router;
