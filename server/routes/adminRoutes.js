const express = require('express');
const router = express.Router();
const {
  getAdminDashboardData,
  toggleDoctorVerification,
} = require('../controllers/adminController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.get('/dashboard-data', protect, authorizeRoles('admin'), getAdminDashboardData);
router.put('/verify-doctor/:id', protect, authorizeRoles('admin'), toggleDoctorVerification);

module.exports = router;