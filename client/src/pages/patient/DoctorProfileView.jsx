import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Building2,
  Stethoscope,
  Award,
  IndianRupee,
  Star,
  ArrowLeft,
  Calendar,
  Image as ImageIcon,
  CreditCard,
  Smartphone,
  Wallet,
} from 'lucide-react';
import api from '../../services/api';

export default function DoctorProfileView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);

  // Review state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Booking & Payment Modal state
  const [showBooking, setShowBooking] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [bookingForm, setBookingForm] = useState({
    appointmentDate: '',
    timeSlot: '10:00 AM',
    consultationType: 'In-Clinic Visit',
    paymentMethod: 'Pay at Clinic',
    symptoms: '',
  });

  const fetchDoctor = async () => {
    try {
      const res = await api.get(`/appointments/doctors/${id}`);
      setDoctor(res.data);
    } catch (error) {
      console.error('Error loading doctor profile', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctor();
  }, [id]);

  const handleModeChange = (mode) => {
    setBookingForm({
      ...bookingForm,
      consultationType: mode,
      paymentMethod:
        mode === 'Online Tele-Consultation' && bookingForm.paymentMethod === 'Pay at Clinic'
          ? 'UPI / QR'
          : bookingForm.paymentMethod,
    });
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmittingReview(true);
    try {
      const res = await api.post(`/appointments/doctors/${id}/reviews`, { rating, comment });
      setDoctor(res.data);
      setComment('');
      setRating(5);
    } catch (error) {
      alert('Failed to post review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();

    const isOnlinePay = bookingForm.paymentMethod !== 'Pay at Clinic';
    if (bookingForm.paymentMethod === 'UPI / QR' && !upiId.trim()) {
      alert('Please enter your UPI ID (e.g. mohit@okicici)');
      return;
    }
    if (bookingForm.paymentMethod === 'Debit / Credit Card' && cardNumber.trim().length < 12) {
      alert('Please enter a valid 12-16 digit card number');
      return;
    }

    setProcessingPayment(true);
    try {
      const txnId = isOnlinePay ? `TXN${Date.now().toString().slice(-8)}` : '';
      await api.post('/appointments', {
        doctorId: doctor._id,
        ...bookingForm,
        paymentStatus: isOnlinePay ? 'Paid' : 'Pending',
        transactionId: txnId,
      });

      alert(
        isOnlinePay
          ? `Payment of ₹${doctor.consultationFee || 500} Successful! (Txn ID: ${txnId})\nAppointment Confirmed with Dr. ${doctor.name}.`
          : `Appointment Booked with Dr. ${doctor.name}! Please pay ₹${doctor.consultationFee || 500} at the clinic.`
      );
      navigate('/patient/dashboard');
    } catch (error) {
      alert(error.response?.data?.message || 'Booking failed');
    } finally {
      setProcessingPayment(false);
    }
  };

  if (loading) return <div className="text-center mt-16 text-slate-500">Loading Clinic Profile...</div>;
  if (!doctor) return <div className="text-center mt-16 text-rose-500">Doctor not found.</div>;

  const avgRating =
    doctor.reviews && doctor.reviews.length > 0
      ? (doctor.reviews.reduce((sum, r) => sum + r.rating, 0) / doctor.reviews.length).toFixed(1)
      : 'New';

  return (
    <div className="max-w-5xl mx-auto mt-6 px-4 pb-12 space-y-6">
      <button
        onClick={() => navigate('/patient/dashboard')}
        className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-teal-700 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Doctors
      </button>

      {/* Doctor & Clinic Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-xl">
                Dr
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Dr. {doctor.name}</h1>
                <p className="text-teal-600 font-medium flex items-center gap-1.5 text-sm">
                  <Stethoscope className="w-4 h-4" /> {doctor.specialization} • {doctor.qualification}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-2 text-sm text-slate-600">
              <span className="flex items-center gap-1 bg-slate-100 px-3 py-1 rounded-full">
                <Award className="w-4 h-4 text-teal-600" /> {doctor.experience} Experience
              </span>
              <span className="flex items-center gap-1 bg-slate-100 px-3 py-1 rounded-full">
                <IndianRupee className="w-4 h-4 text-teal-600" /> ₹{doctor.consultationFee} Fee
              </span>
              <span className="flex items-center gap-1 bg-amber-50 text-amber-700 px-3 py-1 rounded-full font-medium">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" /> {avgRating} ({doctor.reviews?.length || 0} Reviews)
              </span>
            </div>
          </div>

          <button
            onClick={() => setShowBooking(true)}
            className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-xl font-semibold text-sm shadow-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Calendar className="w-4 h-4" /> Book Clinic / Online Slot
          </button>
        </div>

        {/* Clinic Information & Location */}
        <div className="mt-6 pt-6 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Clinic Details & Location
            </h2>
            <p className="font-bold text-slate-900 flex items-center gap-2 text-base">
              <Building2 className="w-4 h-4 text-teal-600" /> {doctor.clinicName}
            </p>
            <p className="text-sm text-slate-600 flex items-start gap-2 mt-1.5">
              <MapPin className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <span>{doctor.clinicAddress}</span>
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">
              About Clinic & Facilities
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{doctor.aboutClinic}</p>
          </div>
        </div>
      </div>

      {/* Clinic Photos Gallery */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
          <ImageIcon className="w-5 h-5 text-teal-600" /> Clinic Photos & Infrastructure
        </h2>

        {doctor.clinicPhotos && doctor.clinicPhotos.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {doctor.clinicPhotos.map((photoUrl, idx) => (
              <div key={idx} className="rounded-xl overflow-hidden border border-slate-200 h-48 bg-slate-100">
                <img
                  src={photoUrl}
                  alt={`Clinic view ${idx + 1}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=600&q=80';
                  }}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl overflow-hidden border border-slate-200 h-44 relative">
              <img
                src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80"
                alt="Clinic Reception"
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2.5 py-1 rounded">
                Clinic Reception & Waiting Area
              </span>
            </div>
            <div className="rounded-xl overflow-hidden border border-slate-200 h-44 relative">
              <img
                src="https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=800&q=80"
                alt="Consultation Room"
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2.5 py-1 rounded">
                Doctor Consultation Chamber
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Patient Reviews & Comments Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
        <h2 className="text-lg font-bold text-slate-900">Patient Reviews & Clinic Feedback</h2>

        <form onSubmit={handleReviewSubmit} className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700">Rate your clinic/doctor experience:</span>
            <select
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
            >
              <option value="5">⭐⭐⭐⭐⭐ (5 - Excellent)</option>
              <option value="4">⭐⭐⭐⭐ (4 - Very Good)</option>
              <option value="3">⭐⭐⭐ (3 - Average)</option>
              <option value="2">⭐⭐ (2 - Poor)</option>
              <option value="1">⭐ (1 - Very Bad)</option>
            </select>
          </div>
          <textarea
            rows="2"
            required
            placeholder="Write your review about doctor behavior, clinic cleanliness, waiting time..."
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <button
            type="submit"
            disabled={submittingReview}
            className="bg-slate-900 text-white px-4 py-2 rounded-lg text-xs font-medium hover:bg-slate-800 cursor-pointer"
          >
            {submittingReview ? 'Posting...' : 'Post Review'}
          </button>
        </form>

        <div className="divide-y divide-slate-200">
          {!doctor.reviews || doctor.reviews.length === 0 ? (
            <p className="text-sm text-slate-500 py-4 text-center">No reviews yet. Be the first to review!</p>
          ) : (
            doctor.reviews.map((rev, index) => (
              <div key={index} className="py-4">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-sm text-slate-900">{rev.patientName}</p>
                  <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
                    ★ {rev.rating}/5
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-1">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Appointment Booking & Payment Modal */}
      {showBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl my-8">
            <h3 className="text-lg font-bold text-slate-900">Book & Pay — Dr. {doctor.name}</h3>
            <p className="text-xs text-slate-500 mb-4">
              {doctor.clinicName} • Fee: <span className="font-bold text-teal-700">₹{doctor.consultationFee || 500}</span>
            </p>

            <form onSubmit={handleBookSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Consultation Mode</label>
                <select
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  value={bookingForm.consultationType}
                  onChange={(e) => handleModeChange(e.target.value)}
                >
                  <option value="In-Clinic Visit">🏥 In-Clinic Visit (Visit Doctor's Clinic)</option>
                  <option value="Online Tele-Consultation">💻 Online Tele-Consultation (From Home)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Select Date</label>
                  <input
                    type="date"
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    value={bookingForm.appointmentDate}
                    onChange={(e) => setBookingForm({ ...bookingForm, appointmentDate: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Time Slot</label>
                  <select
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                    value={bookingForm.timeSlot}
                    onChange={(e) => setBookingForm({ ...bookingForm, timeSlot: e.target.value })}
                  >
                    <option>10:00 AM</option>
                    <option>11:30 AM</option>
                    <option>02:00 PM</option>
                    <option>04:30 PM</option>
                    <option>06:00 PM</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Symptoms / Reason</label>
                <textarea
                  required
                  rows="2"
                  placeholder="Describe your symptoms..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  value={bookingForm.symptoms}
                  onChange={(e) => setBookingForm({ ...bookingForm, symptoms: e.target.value })}
                />
              </div>

              {/* Payment Method Selection */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2.5">
                <label className="block text-xs font-bold text-slate-700">
                  Select Payment Method (₹{doctor.consultationFee || 500})
                </label>

                <div className="grid grid-cols-1 gap-2 text-xs">
                  {bookingForm.consultationType === 'In-Clinic Visit' && (
                    <label className="flex items-center gap-2 p-2 bg-white border rounded-lg cursor-pointer">
                      <input
                        type="radio"
                        name="payMethod"
                        checked={bookingForm.paymentMethod === 'Pay at Clinic'}
                        onChange={() => setBookingForm({ ...bookingForm, paymentMethod: 'Pay at Clinic' })}
                      />
                      <Wallet className="w-4 h-4 text-amber-600" />
                      <span className="font-medium">Pay at Clinic (Cash / QR at Reception)</span>
                    </label>
                  )}

                  <label className="flex items-center gap-2 p-2 bg-white border rounded-lg cursor-pointer">
                    <input
                      type="radio"
                      name="payMethod"
                      checked={bookingForm.paymentMethod === 'UPI / QR'}
                      onChange={() => setBookingForm({ ...bookingForm, paymentMethod: 'UPI / QR' })}
                    />
                    <Smartphone className="w-4 h-4 text-teal-600" />
                    <span className="font-medium">Pay Online via UPI (GPay / PhonePe / Paytm)</span>
                  </label>

                  <label className="flex items-center gap-2 p-2 bg-white border rounded-lg cursor-pointer">
                    <input
                      type="radio"
                      name="payMethod"
                      checked={bookingForm.paymentMethod === 'Debit / Credit Card'}
                      onChange={() => setBookingForm({ ...bookingForm, paymentMethod: 'Debit / Credit Card' })}
                    />
                    <CreditCard className="w-4 h-4 text-indigo-600" />
                    <span className="font-medium">Pay Online via Debit / Credit Card</span>
                  </label>
                </div>

                {bookingForm.paymentMethod === 'UPI / QR' && (
                  <input
                    type="text"
                    placeholder="Enter UPI ID (e.g., name@okaxis)"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                  />
                )}

                {bookingForm.paymentMethod === 'Debit / Credit Card' && (
                  <div className="space-y-2">
                    <input
                      type="text"
                      maxLength="16"
                      placeholder="Card Number (16 digits)"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input type="text" placeholder="MM/YY" className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white" />
                      <input type="password" maxLength="3" placeholder="CVV" className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white" />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowBooking(false)}
                  className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={processingPayment}
                  className="px-5 py-2 text-sm bg-teal-600 text-white rounded-lg hover:bg-teal-700 font-semibold cursor-pointer"
                >
                  {bookingForm.paymentMethod === 'Pay at Clinic'
                    ? 'Confirm Clinic Booking'
                    : `Pay ₹${doctor.consultationFee || 500} & Book`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}