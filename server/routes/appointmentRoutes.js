const express = require('express');
const multer = require('multer');
const path = require('path');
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

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `cert-${Date.now()}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.post(
  '/upload-certificate',
  protect,
  authorizeRoles('doctor'),
  upload.single('certificate'),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    const fileUrl = `http://localhost:5000/uploads/${req.file.filename}`;
    res.json({ certificateUrl: fileUrl });
  }
);

router.get('/doctors', protect, getVerifiedDoctors);
router.get('/doctors/:id', protect, getDoctorProfileById);
router.post('/doctors/:id/reviews', protect, authorizeRoles('patient'), addDoctorReview);
router.put('/doctor-profile', protect, authorizeRoles('doctor'), updateDoctorClinicProfile);

router.post('/', protect, authorizeRoles('patient'), bookAppointment);
router.get('/my', protect, getMyAppointments);
router.put('/:id/status', protect, updateAppointmentStatus);

module.exports = router;