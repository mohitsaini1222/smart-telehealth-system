const User = require('../models/User');
const Appointment = require('../models/Appointment');

// @desc    Get all users & basic clinic analytics
// @route   GET /api/admin/dashboard-data
const getAdminDashboardData = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    const totalPatients = users.filter((u) => u.role === 'patient').length;
    const totalDoctors = users.filter((u) => u.role === 'doctor').length;
    const pendingDoctors = users.filter((u) => u.role === 'doctor' && !u.isVerified).length;
    const totalAppointments = await Appointment.countDocuments();

    res.json({
      stats: {
        totalPatients,
        totalDoctors,
        pendingDoctors,
        totalAppointments,
      },
      users,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify or Unverify a Doctor
// @route   PUT /api/admin/verify-doctor/:id
const toggleDoctorVerification = async (req, res) => {
  try {
    const doctor = await User.findById(req.params.id);
    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    doctor.isVerified = !doctor.isVerified;
    await doctor.save();

    res.json({
      message: `Doctor ${doctor.isVerified ? 'Verified' : 'Unverified'} successfully`,
      doctor,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAdminDashboardData, toggleDoctorVerification };