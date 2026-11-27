const express = require('express');
const router = express.Router();
const {
  getVerifiedDoctors,
  getDoctorProfileById,
  updateDoctorClinicProfile,
  addDoctorReview,
  bookAppointment,
  getMyAppointments,
  updateAppointmentStatus,
} = require('../controllers/appointmentController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.get('/doctors', protect, getVerifiedDoctors);
router.get('/doctors/:id', protect, getDoctorProfileById);
router.post('/doctors/:id/reviews', protect, authorizeRoles('patient'), addDoctorReview);
router.put('/doctor-profile', protect, authorizeRoles('doctor'), updateDoctorClinicProfile);

router.post('/', protect, authorizeRoles('patient'), bookAppointment);
router.get('/my', protect, getMyAppointments);
router.put('/:id/status', protect, updateAppointmentStatus);

module.exports = router;