import { useEffect, useState } from 'react';
import { Calendar, Clock, User, FileText, Plus, Trash2, CheckCircle, Building2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [prescribedIds, setPrescribedIds] = useState([]);
  const [selectedApt, setSelectedApt] = useState(null);
  const [showProfileModal, setShowProfileModal] = useState(false);

  // Clinic Profile Form State
  const [clinicForm, setClinicForm] = useState({
    specialization: user?.specialization || 'General Physician',
    qualification: user?.qualification || 'MBBS, MD',
    experience: user?.experience || '5 Years',
    consultationFee: user?.consultationFee || 500,
    clinicName: user?.clinicName || 'City Care Clinic',
    clinicAddress: user?.clinicAddress || 'Sector 14, Main Market',
    aboutClinic: user?.aboutClinic || 'Well-equipped clinic with modern facilities and comfortable waiting lounge.',
    photo1: '',
    photo2: '',
  });

  // E-Prescription Form State
  const [diagnosis, setDiagnosis] = useState('');
  const [advice, setAdvice] = useState('');
  const [medicines, setMedicines] = useState([
    { name: '', dosage: '1-0-1 (After Food)', duration: '5 Days' },
  ]);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      const [aptRes, rxRes, docRes] = await Promise.all([
        api.get('/appointments/my'),
        api.get('/prescriptions/my'),
        api.get(`/appointments/doctors/${user._id}`),
      ]);
      setAppointments(aptRes.data);
      setPrescribedIds(rxRes.data.map((rx) => rx.appointment?._id));
      if (docRes.data) {
        setClinicForm({
          specialization: docRes.data.specialization || '',
          qualification: docRes.data.qualification || '',
          experience: docRes.data.experience || '',
          consultationFee: docRes.data.consultationFee || 500,
          clinicName: docRes.data.clinicName || '',
          clinicAddress: docRes.data.clinicAddress || '',
          aboutClinic: docRes.data.aboutClinic || '',
          photo1: docRes.data.clinicPhotos?.[0] || '',
          photo2: docRes.data.clinicPhotos?.[1] || '',
        });
      }
    } catch (error) {
      console.error('Error loading doctor data', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      const photos = [clinicForm.photo1, clinicForm.photo2].filter((url) => url.trim() !== '');
      await api.put('/appointments/doctor-profile', {
        ...clinicForm,
        clinicPhotos: photos,
      });
      alert('Clinic Profile & Photos updated successfully!');
      setShowProfileModal(false);
    } catch (error) {
      alert('Failed to update clinic profile');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/appointments/${id}/status`, { status });
      fetchData();
    } catch (error) {
      alert('Failed to update status');
    }
  };

  const handleAddMedicine = () => {
    setMedicines([...medicines, { name: '', dosage: '1-0-1 (After Food)', duration: '5 Days' }]);
  };

  const handleRemoveMedicine = (index) => {
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const handleMedicineChange = (index, field, value) => {
    const updated = [...medicines];
    updated[index][field] = value;
    setMedicines(updated);
  };

  const handlePrescriptionSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/prescriptions', {
        appointmentId: selectedApt._id,
        diagnosis,
        medicines,
        advice,
      });
      alert('Digital E-Prescription issued successfully!');
      setSelectedApt(null);
      setDiagnosis('');
      setAdvice('');
      setMedicines([{ name: '', dosage: '1-0-1 (After Food)', duration: '5 Days' }]);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to issue prescription');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto mt-8 px-4 pb-12 space-y-8">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Doctor Dashboard</h1>
          <p className="text-slate-600 mt-1">Dr. {user?.name} — {clinicForm.specialization}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setShowProfileModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            <Building2 className="w-4 h-4" /> Edit Clinic Profile & Photos
          </button>
          <span
            className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
              user?.isVerified ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
            }`}
          >
            {user?.isVerified ? 'Verified Account' : 'Pending Admin Approval'}
          </span>
        </div>
      </div>

      {/* Patient Appointments Management */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">Patient Appointments & Arrival Schedule</h2>
        </div>

        <div className="divide-y divide-slate-200">
          {appointments.length === 0 ? (
            <p className="px-6 py-8 text-center text-sm text-slate-500">
              No patient appointments scheduled yet.
            </p>
          ) : (
            appointments.map((apt) => {
              const isPrescribed = prescribedIds.includes(apt._id);
              return (
                <div key={apt._id} className="px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-semibold text-slate-900">
                      <User className="w-4 h-4 text-teal-600" />
                      <span>{apt.patient?.name}</span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded font-medium ${
                          apt.consultationType === 'In-Clinic Visit'
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-sky-100 text-sky-700'
                        }`}
                      >
                        {apt.consultationType || 'In-Clinic Visit'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 mt-1">
                      <span className="font-medium">Symptoms:</span> {apt.symptoms}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-slate-500 mt-1.5">
                      <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {apt.appointmentDate}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Arrival Slot: {apt.timeSlot}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 mr-1">
                      {apt.status}
                    </span>

                    {apt.status === 'Pending' && (
                      <button
                        onClick={() => handleStatusChange(apt._id, 'Confirmed')}
                        className="px-3 py-1.5 bg-blue-600 text-white text-xs rounded-lg hover:bg-blue-700 cursor-pointer"
                      >
                        Confirm
                      </button>
                    )}

                    {apt.status !== 'Cancelled' && !isPrescribed && (
                      <button
                        onClick={() => setSelectedApt(apt)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-teal-600 text-white text-xs font-medium rounded-lg hover:bg-teal-700 cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Write E-Prescription
                      </button>
                    )}

                    {isPrescribed && (
                      <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                        <CheckCircle className="w-3.5 h-3.5" /> Rx Issued
                      </span>
                    )}

                    {apt.status === 'Pending' && (
                      <button
                        onClick={() => handleStatusChange(apt._id, 'Cancelled')}
                        className="px-3 py-1.5 bg-rose-50 text-rose-600 text-xs rounded-lg hover:bg-rose-100 cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Clinic Profile & Photos Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-xl max-w-xl w-full p-6 shadow-xl my-8">
            <h3 className="text-xl font-bold text-slate-900 mb-1">Setup Clinic Profile & Photos</h3>
            <p className="text-xs text-slate-500 mb-4">Patients will see this information when visiting your profile</p>

            <form onSubmit={handleProfileSave} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Clinic Name</label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    value={clinicForm.clinicName}
                    onChange={(e) => setClinicForm({ ...clinicForm, clinicName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Consultation Fee (₹)</label>
                  <input
                    type="number"
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    value={clinicForm.consultationFee}
                    onChange={(e) => setClinicForm({ ...clinicForm, consultationFee: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Qualification</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    value={clinicForm.qualification}
                    onChange={(e) => setClinicForm({ ...clinicForm, qualification: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Experience</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    value={clinicForm.experience}
                    onChange={(e) => setClinicForm({ ...clinicForm, experience: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Clinic Full Location / Address</label>
                <input
                  type="text"
                  required
                  placeholder="Shop 12, First Floor, City Center, Jaipur"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  value={clinicForm.clinicAddress}
                  onChange={(e) => setClinicForm({ ...clinicForm, clinicAddress: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">About Clinic & Facilities</label>
                <textarea
                  rows="2"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  value={clinicForm.aboutClinic}
                  onChange={(e) => setClinicForm({ ...clinicForm, aboutClinic: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Clinic Photo URL 1</label>
                  <input
                    type="url"
                    placeholder="https://example.com/clinic1.jpg"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    value={clinicForm.photo1}
                    onChange={(e) => setClinicForm({ ...clinicForm, photo1: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Clinic Photo URL 2</label>
                  <input
                    type="url"
                    placeholder="https://example.com/clinic2.jpg"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    value={clinicForm.photo2}
                    onChange={(e) => setClinicForm({ ...clinicForm, photo2: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm bg-teal-600 text-white rounded-lg hover:bg-teal-700 font-medium cursor-pointer"
                >
                  Save Clinic Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* E-Prescription Modal */}
      {selectedApt && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 shadow-xl my-8">
            <h3 className="text-xl font-bold text-slate-900">Issue Digital E-Prescription</h3>
            <p className="text-xs text-slate-500 mb-4">
              Patient: <span className="font-semibold text-slate-700">{selectedApt.patient?.name}</span> | Symptoms: {selectedApt.symptoms}
            </p>

            <form onSubmit={handlePrescriptionSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Diagnosis *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Acute Viral Fever, Seasonal Rhinitis"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-slate-700">Medicines (Rx) *</label>
                  <button
                    type="button"
                    onClick={handleAddMedicine}
                    className="flex items-center gap-1 text-xs font-medium text-teal-600 hover:text-teal-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Medicine
                  </button>
                </div>

                <div className="space-y-2">
                  {medicines.map((med, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                      <input
                        type="text"
                        required
                        placeholder="Medicine Name"
                        className="sm:col-span-5 px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white"
                        value={med.name}
                        onChange={(e) => handleMedicineChange(idx, 'name', e.target.value)}
                      />
                      <input
                        type="text"
                        required
                        placeholder="Dosage (1-0-1)"
                        className="sm:col-span-4 px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white"
                        value={med.dosage}
                        onChange={(e) => handleMedicineChange(idx, 'dosage', e.target.value)}
                      />
                      <input
                        type="text"
                        required
                        placeholder="Duration"
                        className="sm:col-span-2 px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white"
                        value={med.duration}
                        onChange={(e) => handleMedicineChange(idx, 'duration', e.target.value)}
                      />
                      {medicines.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMedicine(idx)}
                          className="sm:col-span-1 text-rose-500 hover:text-rose-700 flex justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Medical Advice / Precautions</label>
                <textarea
                  rows="2"
                  placeholder="Drink plenty of warm water, take rest for 3 days..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  value={advice}
                  onChange={(e) => setAdvice(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setSelectedApt(null)}
                  className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-sm bg-teal-600 text-white rounded-lg hover:bg-teal-700 font-medium cursor-pointer"
                >
                  {submitting ? 'Issuing...' : 'Issue E-Prescription'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}