const User = require('../models/User');
const Appointment = require('../models/Appointment');

// @desc    Get all verified doctors (with search by name, specialty, or city/address)
// @route   GET /api/appointments/doctors
const getVerifiedDoctors = async (req, res) => {
  try {
    const keyword = req.query.search
      ? {
          $or: [
            { name: { $regex: req.query.search, $options: 'i' } },
            { specialization: { $regex: req.query.search, $options: 'i' } },
            { clinicAddress: { $regex: req.query.search, $options: 'i' } },
            { clinicName: { $regex: req.query.search, $options: 'i' } },
          ],
        }
      : {};

    const doctors = await User.find({
      role: 'doctor',
      isVerified: true,
      ...keyword,
    }).select('-password');

    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single doctor full profile & clinic details
// @route   GET /api/appointments/doctors/:id
const getDoctorProfileById = async (req, res) => {
  try {
    const doctor = await User.findOne({ _id: req.params.id, role: 'doctor' }).select('-password');
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    res.json(doctor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update Doctor Clinic Profile, Photos & Medical Credentials
// @route   PUT /api/appointments/doctor-profile
const updateDoctorClinicProfile = async (req, res) => {
  try {
    const doctor = await User.findById(req.user._id);
    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    const {
      specialization,
      qualification,
      experience,
      consultationFee,
      clinicName,
      clinicAddress,
      aboutClinic,
      clinicPhotos,
      licenseNumber,
      certificateUrl,
    } = req.body;

    if (specialization) doctor.specialization = specialization;
    if (qualification) doctor.qualification = qualification;
    if (experience) doctor.experience = experience;
    if (consultationFee !== undefined) doctor.consultationFee = consultationFee;
    if (clinicName) doctor.clinicName = clinicName;
    if (clinicAddress) doctor.clinicAddress = clinicAddress;
    if (aboutClinic) doctor.aboutClinic = aboutClinic;
    if (Array.isArray(clinicPhotos)) doctor.clinicPhotos = clinicPhotos;
    if (licenseNumber !== undefined) doctor.licenseNumber = licenseNumber;
    if (certificateUrl !== undefined) doctor.certificateUrl = certificateUrl;

    await doctor.save();
    res.json(doctor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add patient review & rating for a doctor/clinic
// @route   POST /api/appointments/doctors/:id/reviews
const addDoctorReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const doctor = await User.findOne({ _id: req.params.id, role: 'doctor' });

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    doctor.reviews.unshift({
      patientName: req.user.name,
      rating: Number(rating) || 5,
      comment,
    });

    await doctor.save();
    res.status(201).json(doctor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Book a new appointment (with Double-Booking Prevention & Payment Details)
// @route   POST /api/appointments
const bookAppointment = async (req, res) => {
  try {
    const {
      doctorId,
      appointmentDate,
      timeSlot,
      consultationType,
      symptoms,
      paymentMethod,
      paymentStatus,
      transactionId,
    } = req.body;

    if (!doctorId || !appointmentDate || !timeSlot || !symptoms) {
      return res.status(400).json({ message: 'Please fill all appointment details' });
    }

    // Prevent Double Booking (Cancelled slots are automatically freed)
    const existingSlot = await Appointment.findOne({
      doctor: doctorId,
      appointmentDate,
      timeSlot,
      status: { $ne: 'Cancelled' },
    });

    if (existingSlot) {
      return res.status(400).json({
        message: 'This time slot is already booked for this doctor. Please choose another time.',
      });
    }

    const doctor = await User.findById(doctorId);

    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor: doctorId,
      appointmentDate,
      timeSlot,
      consultationType: consultationType || 'In-Clinic Visit',
      symptoms,
      amountPaid: doctor ? doctor.consultationFee : 500,
      paymentMethod: paymentMethod || 'Pay at Clinic',
      paymentStatus: paymentStatus || 'Pending',
      transactionId: transactionId || '',
    });

    res.status(201).json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged-in user's appointments
// @route   GET /api/appointments/my
const getMyAppointments = async (req, res) => {
  try {
    const filter =
      req.user.role === 'doctor'
        ? { doctor: req.user._id }
        : { patient: req.user._id };

    const appointments = await Appointment.find(filter)
      .populate('patient', 'name email')
      .populate('doctor', 'name email specialization clinicName clinicAddress consultationFee')
      .sort({ createdAt: -1 });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update appointment status (Doctor or Patient cancel with automatic refund flag)
// @route   PUT /api/appointments/:id/status
const updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (req.user.role === 'patient' && status !== 'Cancelled') {
      return res.status(403).json({ message: 'Patients can only cancel their appointments' });
    }

    appointment.status = status;

    // If paid online and cancelled, mark payment as Refunded
    if (status === 'Cancelled' && appointment.paymentStatus === 'Paid') {
      appointment.paymentStatus = 'Refunded';
    }

    await appointment.save();

    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getVerifiedDoctors,
  getDoctorProfileById,
  updateDoctorClinicProfile,
  addDoctorReview,
  bookAppointment,
  getMyAppointments,
  updateAppointmentStatus,
};