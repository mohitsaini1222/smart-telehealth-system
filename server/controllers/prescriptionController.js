const Prescription = require('../models/Prescription');
const Appointment = require('../models/Appointment');

// @desc    Create a digital E-Prescription (Doctor)
// @route   POST /api/prescriptions
const createPrescription = async (req, res) => {
  try {
    const { appointmentId, diagnosis, medicines, advice } = req.body;

    if (!appointmentId || !diagnosis || !medicines || medicines.length === 0) {
      return res.status(400).json({ message: 'Diagnosis and at least one medicine are required' });
    }

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    const existing = await Prescription.findOne({ appointment: appointmentId });
    if (existing) {
      return res.status(400).json({ message: 'Prescription already issued for this appointment' });
    }

    const prescription = await Prescription.create({
      appointment: appointment._id,
      patient: appointment.patient,
      doctor: req.user._id,
      diagnosis,
      medicines,
      advice,
    });

    // Mark appointment as Completed automatically
    appointment.status = 'Completed';
    await appointment.save();

    res.status(201).json(prescription);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all prescriptions for logged-in Patient or Doctor
// @route   GET /api/prescriptions/my
const getMyPrescriptions = async (req, res) => {
  try {
    const filter =
      req.user.role === 'doctor'
        ? { doctor: req.user._id }
        : { patient: req.user._id };

    const prescriptions = await Prescription.find(filter)
      .populate('patient', 'name email')
      .populate('doctor', 'name email specialization')
      .populate('appointment', 'appointmentDate timeSlot symptoms')
      .sort({ createdAt: -1 });

    res.json(prescriptions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createPrescription, getMyPrescriptions };