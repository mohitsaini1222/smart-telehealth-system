const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    appointmentDate: {
      type: String,
      required: true,
    },
    timeSlot: {
      type: String,
      required: true,
    },
    consultationType: {
      type: String,
      enum: ['In-Clinic Visit', 'Online Tele-Consultation'],
      default: 'In-Clinic Visit',
    },
    symptoms: {
      type: String,
      required: true,
      trim: true,
    },
    amountPaid: {
      type: Number,
      default: 500,
    },
    paymentMethod: {
      type: String,
      enum: ['Pay at Clinic', 'UPI / QR', 'Debit / Credit Card'],
      default: 'Pay at Clinic',
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Refunded'],
      default: 'Pending',
    },
    transactionId: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Appointment', appointmentSchema);