const express = require('express');
const router = express.Router();
const {
  createPrescription,
  getMyPrescriptions,
} = require('../controllers/prescriptionController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.post('/', protect, authorizeRoles('doctor'), createPrescription);
router.get('/my', protect, getMyPrescriptions);

module.exports = router;