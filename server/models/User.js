const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a name'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Please add an email'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Please add a password'],
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ['patient', 'doctor', 'admin'],
      default: 'patient',
    },
    // Doctor & Clinic Profile Details
    specialization: {
      type: String,
      default: 'General Physician',
    },
    qualification: {
      type: String,
      default: 'MBBS',
    },
    experience: {
      type: String,
      default: '2 Years',
    },
    consultationFee: {
      type: Number,
      default: 500,
    },
    clinicName: {
      type: String,
      default: 'City Care Clinic',
    },
    clinicAddress: {
      type: String,
      default: 'Main Market, City Center',
    },
    aboutClinic: {
      type: String,
      default: 'Modern healthcare clinic equipped with digital diagnostics and comfortable patient waiting area.',
    },
    clinicPhotos: [
      {
        type: String,
      },
    ],
    licenseNumber: {
      type: String,
      default: '',
    },
    certificateUrl: {
      type: String,
      default: '',
    },
    reviews: [
      {
        patientName: String,
        rating: { type: Number, min: 1, max: 5, default: 5 },
        comment: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
