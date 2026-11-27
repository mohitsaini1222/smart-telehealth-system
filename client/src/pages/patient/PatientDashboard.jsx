import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Calendar, Clock, Stethoscope, FileText, Printer, Activity, MapPin, Star } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function PatientDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedRx, setSelectedRx] = useState(null);

  const [bookingForm, setBookingForm] = useState({
    appointmentDate: '',
    timeSlot: '10:00 AM',
    consultationType: 'In-Clinic Visit',
    symptoms: '',
  });
  const [message, setMessage] = useState('');

  const fetchDoctors = async (query = '') => {
    try {
      const res = await api.get(`/appointments/doctors?search=${query}`);
      setDoctors(res.data);
    } catch (error) {
      console.error('Error loading doctors', error);
    }
  };

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/appointments/my');
      setAppointments(res.data);
    } catch (error) {
      console.error('Error loading appointments', error);
    }
  };

  const fetchPrescriptions = async () => {
    try {
      const res = await api.get('/prescriptions/my');
      setPrescriptions(res.data);
    } catch (error) {
      console.error('Error loading prescriptions', error);
    }
  };

  useEffect(() => {
    fetchDoctors();
    fetchAppointments();
    fetchPrescriptions();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchDoctors(search);
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/appointments', {
        doctorId: selectedDoctor._id,
        ...bookingForm,
      });
      setMessage(`Appointment booked (${bookingForm.consultationType}) with Dr. ${selectedDoctor.name}!`);
      setSelectedDoctor(null);
      setBookingForm({ appointmentDate: '', timeSlot: '10:00 AM', consultationType: 'In-Clinic Visit', symptoms: '' });
      fetchAppointments();
    } catch (error) {
      alert(error.response?.data?.message || 'Booking failed');
    }
  };

  const handleCancelAppointment = async (aptId) => {
    try {
      await api.put(`/appointments/${aptId}/status`, { status: 'Cancelled' });
      fetchAppointments();
    } catch (error) {
      alert('Failed to cancel appointment');
    }
  };

  return (
    <div className="max-w-6xl mx-auto mt-8 px-4 pb-12 space-y-8">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.name}</h1>
        <p className="text-sm text-slate-500 mt-1">Search doctors by name, specialty, or clinic location</p>
      </div>

      {message && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-lg text-sm">
          {message}
        </div>
      )}

      {/* Search & Verified Doctors Section */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-slate-900">Find a Verified Doctor & Clinic</h2>
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Name, specialty, or city..."
                className="pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-teal-500"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {doctors.length === 0 ? (
            <p className="text-sm text-slate-500 col-span-3">
              No verified doctors available right now.
            </p>
          ) : (
            doctors.map((doc) => (
              <div key={doc._id} className="border border-slate-200 rounded-xl p-5 flex flex-col justify-between hover:border-teal-300 transition">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-teal-600 font-semibold">
                      <Stethoscope className="w-5 h-5" />
                      <span>Dr. {doc.name}</span>
                    </div>
                    <span className="text-xs font-semibold bg-amber-50 text-amber-700 px-2 py-0.5 rounded flex items-center gap-1">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      {doc.reviews?.length || 0}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-700 mt-1">{doc.specialization}</p>
                  <p className="text-xs text-slate-500 mt-1.5 flex items-start gap-1">
                    <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                    <span>{doc.clinicName} — {doc.clinicAddress}</span>
                  </p>
                  <p className="text-xs font-semibold text-slate-700 mt-2">Fee: ₹{doc.consultationFee || 500}</p>
                </div>

                <div className="mt-4 space-y-2">
                  <button
                    onClick={() => navigate(`/patient/doctor/${doc._id}`)}
                    className="w-full bg-slate-100 text-slate-800 hover:bg-slate-200 py-2 rounded-lg text-xs font-semibold transition cursor-pointer"
                  >
                    Visit Clinic Profile & Photos
                  </button>
                  <button
                    onClick={() => setSelectedDoctor(doc)}
                    className="w-full bg-teal-600 text-white hover:bg-teal-700 py-2 rounded-lg text-xs font-semibold transition cursor-pointer"
                  >
                    Book Appointment
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Patient Medical Vault (Digital E-Prescriptions) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Medical Vault & E-Prescriptions</h2>
            <p className="text-xs text-slate-500">Your verified digital prescriptions issued by doctors</p>
          </div>
          <span className="text-xs font-semibold bg-teal-50 text-teal-700 px-3 py-1 rounded-full">
            {prescriptions.length} Records
          </span>
        </div>

        <div className="divide-y divide-slate-200">
          {prescriptions.length === 0 ? (
            <p className="px-6 py-8 text-center text-sm text-slate-500">
              No digital prescriptions yet. Prescriptions appear here after doctor consultation.
            </p>
          ) : (
            prescriptions.map((rx) => (
              <div key={rx._id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-slate-900">
                    Diagnosis: <span className="text-teal-700">{rx.diagnosis}</span>
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    Issued by <span className="font-medium">Dr. {rx.doctor?.name}</span> ({rx.doctor?.specialization}) • Date: {rx.appointment?.appointmentDate}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedRx(rx)}
                  className="self-start sm:self-center flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  View / Print Rx
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* My Appointments List */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">My Appointments</h2>
        </div>

        <div className="divide-y divide-slate-200">
          {appointments.length === 0 ? (
            <p className="px-6 py-8 text-center text-sm text-slate-500">No appointments booked yet.</p>
          ) : (
            appointments.map((apt) => (
              <div key={apt._id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-slate-900">
                      Dr. {apt.doctor?.name} <span className="text-xs font-normal text-slate-500">({apt.doctor?.specialization})</span>
                    </p>
                    <span className="text-xs bg-purple-50 text-purple-700 px-2 py-0.5 rounded font-medium">
                      {apt.consultationType || 'In-Clinic Visit'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Clinic: {apt.doctor?.clinicName} — {apt.doctor?.clinicAddress}
                  </p>
                  <p className="text-sm text-slate-600 mt-0.5">Symptoms: {apt.symptoms}</p>
                  <div className="flex items-center gap-4 text-xs text-slate-500 mt-1.5">
                    <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {apt.appointmentDate}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Arrival Time: {apt.timeSlot}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-center">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      apt.status === 'Confirmed'
                        ? 'bg-blue-100 text-blue-700'
                        : apt.status === 'Completed'
                        ? 'bg-emerald-100 text-emerald-700'
                        : apt.status === 'Cancelled'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {apt.status}
                  </span>

                  {apt.status === 'Pending' && (
                    <button
                      onClick={() => handleCancelAppointment(apt._id)}
                      className="px-2.5 py-1 text-xs bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100 cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Booking Form Modal */}
      {selectedDoctor && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">
              Book Appointment with Dr. {selectedDoctor.name}
            </h3>
            <p className="text-xs text-slate-500 mb-4">{selectedDoctor.clinicName} • {selectedDoctor.clinicAddress}</p>

            <form onSubmit={handleBookSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Consultation Mode</label>
                <select
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  value={bookingForm.consultationType}
                  onChange={(e) => setBookingForm({ ...bookingForm, consultationType: e.target.value })}
                >
                  <option value="In-Clinic Visit">🏥 In-Clinic Visit (Visit Doctor's Clinic)</option>
                  <option value="Online Tele-Consultation">💻 Online Tele-Consultation (From Home)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Select Date</label>
                <input
                  type="date"
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  value={bookingForm.appointmentDate}
                  onChange={(e) => setBookingForm({ ...bookingForm, appointmentDate: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Arrival / Time Slot</label>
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

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Symptoms / Reason</label>
                <textarea
                  required
                  rows="3"
                  placeholder="Describe your health concern..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  value={bookingForm.symptoms}
                  onChange={(e) => setBookingForm({ ...bookingForm, symptoms: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedDoctor(null)}
                  className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm bg-teal-600 text-white rounded-lg hover:bg-teal-700 font-medium cursor-pointer"
                >
                  Confirm Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Digital E-Prescription Slip Modal */}
      {selectedRx && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-xl max-w-2xl w-full p-8 shadow-2xl border border-slate-200 my-8">
            <div className="flex items-center justify-between border-b-2 border-teal-600 pb-4">
              <div className="flex items-center gap-2 text-teal-700 font-bold text-xl">
                <Activity className="w-7 h-7" />
                <span>Smart Tele-Health Clinic</span>
              </div>
              <div className="text-right text-xs text-slate-500">
                <p className="font-semibold text-slate-800">Dr. {selectedRx.doctor?.name}</p>
                <p>{selectedRx.doctor?.specialization}</p>
                <p>{selectedRx.doctor?.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 py-4 border-b border-slate-200 text-sm">
              <div>
                <p className="text-xs text-slate-400">PATIENT NAME</p>
                <p className="font-semibold text-slate-900">{selectedRx.patient?.name}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400">CONSULTATION DATE</p>
                <p className="font-semibold text-slate-900">{selectedRx.appointment?.appointmentDate}</p>
              </div>
            </div>

            <div className="py-4">
              <p className="text-xs font-semibold text-slate-400 uppercase">Diagnosis</p>
              <p className="text-base font-bold text-slate-900 mt-0.5">{selectedRx.diagnosis}</p>
            </div>

            <div className="py-2">
              <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Prescribed Medicines (Rx)</p>
              <table className="w-full text-left text-sm border border-slate-200">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="px-3 py-2">Medicine</th>
                    <th className="px-3 py-2">Dosage</th>
                    <th className="px-3 py-2">Duration</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {selectedRx.medicines.map((med, i) => (
                    <tr key={i}>
                      <td className="px-3 py-2 font-medium text-slate-900">{med.name}</td>
                      <td className="px-3 py-2 text-slate-600">{med.dosage}</td>
                      <td className="px-3 py-2 text-slate-600">{med.duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {selectedRx.advice && (
              <div className="mt-4 bg-slate-50 p-3 rounded-lg border border-slate-200 text-sm">
                <span className="font-semibold text-slate-700">Doctor's Advice: </span>
                <span className="text-slate-600">{selectedRx.advice}</span>
              </div>
            )}

            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-200">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-4 py-2 bg-teal-600 text-white text-sm font-medium rounded-lg hover:bg-teal-700 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Print / Save PDF
              </button>
              <button
                onClick={() => setSelectedRx(null)}
                className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}