import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Calendar,
  CheckCircle,
  Clock,
  FilePlus,
  Building2,
  ShieldCheck,
  ShieldAlert,
  Upload,
} from 'lucide-react';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [profile, setProfile] = useState({
    specialization: '',
    qualification: '',
    experience: '',
    consultationFee: 500,
    clinicName: '',
    clinicAddress: '',
    aboutClinic: '',
    clinicPhotos: [],
    licenseNumber: '',
    certificateUrl: '',
    isVerified: false,
  });
  const [photoInput, setPhotoInput] = useState('');
  const [uploadingCert, setUploadingCert] = useState(false);

  // Prescription Modal State
  const [selectedApt, setSelectedApt] = useState(null);
  const [diagnosis, setDiagnosis] = useState('');
  const [medicines, setMedicines] = useState([{ name: '', dosage: '', duration: '' }]);
  const [advice, setAdvice] = useState('');

  const fetchDashboardData = async () => {
    try {
      const [aptRes, docRes] = await Promise.all([
        api.get('/appointments/my'),
        api.get(`/appointments/doctors/${user._id}`),
      ]);
      setAppointments(aptRes.data);
      setProfile(docRes.data);
    } catch (err) {
      console.error('Error loading doctor dashboard:', err);
    }
  };

  useEffect(() => {
    if (user) fetchDashboardData();
  }, [user]);

  const handleCertificateUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('certificate', file);

    try {
      setUploadingCert(true);
      const res = await api.post('/appointments/upload-certificate', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProfile({ ...profile, certificateUrl: res.data.certificateUrl });
      alert('Certificate uploaded! Click "Save Clinic & Credentials" below to save.');
    } catch (err) {
      alert('Certificate upload failed');
    } finally {
      setUploadingCert(false);
    }
  };

  const handleAddPhoto = () => {
    if (!photoInput.trim()) return;
    setProfile({
      ...profile,
      clinicPhotos: [...(profile.clinicPhotos || []), photoInput.trim()],
    });
    setPhotoInput('');
  };

  const handleRemovePhoto = (idx) => {
    setProfile({
      ...profile,
      clinicPhotos: profile.clinicPhotos.filter((_, i) => i !== idx),
    });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put('/appointments/doctor-profile', profile);
      setProfile(res.data);
      alert('Clinic profile & certificate details saved!');
    } catch (err) {
      alert('Failed to update profile');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/appointments/${id}/status`, { status });
      fetchDashboardData();
    } catch (err) {
      alert('Status update failed');
    }
  };

  const handleAddMedicineRow = () => {
    setMedicines([...medicines, { name: '', dosage: '', duration: '' }]);
  };

  const handleMedicineChange = (idx, field, value) => {
    const updated = [...medicines];
    updated[idx][field] = value;
    setMedicines(updated);
  };

  const handleIssuePrescription = async (e) => {
    e.preventDefault();
    try {
      await api.post('/prescriptions', {
        appointmentId: selectedApt._id,
        diagnosis,
        medicines,
        advice,
      });
      setSelectedApt(null);
      setDiagnosis('');
      setMedicines([{ name: '', dosage: '', duration: '' }]);
      setAdvice('');
      fetchDashboardData();
      alert('E-Prescription issued successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to issue prescription');
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* Header & Verification Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dr. {user?.name}</h1>
          <p className="text-sm text-slate-500">Manage appointments, clinic profile, and credentials</p>
        </div>
        <div>
          {profile.isVerified ? (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <ShieldCheck className="w-4 h-4" /> Verified by Admin
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
              <ShieldAlert className="w-4 h-4" /> Pending Admin Verification
            </span>
          )}
        </div>
      </div>

      {/* Clinic & Credential Setup Form */}
      <form onSubmit={handleSaveProfile} className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Building2 className="w-5 h-5 text-teal-600" />
          <h2 className="font-bold text-slate-800">Clinic Infrastructure & Medical Credentials</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Specialization</label>
            <input
              type="text"
              placeholder="e.g., Cardiologist"
              value={profile.specialization || ''}
              onChange={(e) => setProfile({ ...profile, specialization: e.target.value })}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Qualification</label>
            <input
              type="text"
              placeholder="e.g., MBBS, MD"
              value={profile.qualification || ''}
              onChange={(e) => setProfile({ ...profile, qualification: e.target.value })}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Experience</label>
            <input
              type="text"
              placeholder="e.g., 5 Years"
              value={profile.experience || ''}
              onChange={(e) => setProfile({ ...profile, experience: e.target.value })}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Consultation Fee (₹)</label>
            <input
              type="number"
              value={profile.consultationFee || 0}
              onChange={(e) => setProfile({ ...profile, consultationFee: Number(e.target.value) })}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Clinic Name</label>
            <input
              type="text"
              placeholder="e.g., City Care Clinic"
              value={profile.clinicName || ''}
              onChange={(e) => setProfile({ ...profile, clinicName: e.target.value })}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Medical Registration / License No.
            </label>
            <input
              type="text"
              placeholder="e.g., MCI-2026-88421"
              value={profile.licenseNumber || ''}
              onChange={(e) => setProfile({ ...profile, licenseNumber: e.target.value })}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Clinic Address</label>
            <input
              type="text"
              placeholder="Full clinic address"
              value={profile.clinicAddress || ''}
              onChange={(e) => setProfile({ ...profile, clinicAddress: e.target.value })}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-slate-600 mb-1">About Clinic</label>
            <textarea
              rows="2"
              value={profile.aboutClinic || ''}
              onChange={(e) => setProfile({ ...profile, aboutClinic: e.target.value })}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Upload Medical Degree / Certificate (Photo or PDF)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={handleCertificateUpload}
                className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100"
              />
              {uploadingCert && <span className="text-xs text-amber-600">Uploading...</span>}
              {profile.certificateUrl && (
                <a
                  href={profile.certificateUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-teal-600 underline"
                >
                  View Uploaded Certificate
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Clinic Photos URL Manager */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-600">Clinic Infrastructure Photos (URLs)</label>
          <div className="flex gap-2">
            <input
              type="url"
              placeholder="Paste clinic image URL..."
              value={photoInput}
              onChange={(e) => setPhotoInput(e.target.value)}
              className="flex-1 border border-slate-200 rounded-lg px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={handleAddPhoto}
              className="px-4 py-2 bg-slate-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
            >
              Add Photo
            </button>
          </div>
          {profile.clinicPhotos?.length > 0 && (
            <div className="flex flex-wrap gap-3 pt-2">
              {profile.clinicPhotos.map((url, idx) => (
                <div key={idx} className="relative group">
                  <img src={url} alt="Clinic" className="w-24 h-16 object-cover rounded-lg border" />
                  <button
                    type="button"
                    onClick={() => handleRemovePhoto(idx)}
                    className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white text-xs w-5 h-5 rounded-full cursor-pointer"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg cursor-pointer"
        >
          <Upload className="w-4 h-4" />
          <span>Save Clinic & Credentials</span>
        </button>
      </form>

      {/* Appointments List */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <h2 className="font-bold text-slate-800 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-teal-600" />
          <span>Patient Appointments</span>
        </h2>

        {appointments.length === 0 ? (
          <p className="text-sm text-slate-500">No appointments booked yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {appointments.map((apt) => (
              <div key={apt._id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-slate-800">{apt.patient?.name}</p>
                  <p className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {apt.appointmentDate} at {apt.timeSlot} • {apt.consultationType}
                    </span>
                  </p>
                  {apt.symptoms && <p className="text-xs text-slate-600 mt-1">Symptoms: {apt.symptoms}</p>}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                    {apt.status}
                  </span>

                  {apt.status === 'Pending' && (
                    <button
                      onClick={() => handleStatusChange(apt._id, 'Confirmed')}
                      className="inline-flex items-center gap-1 bg-emerald-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> Confirm
                    </button>
                  )}

                  {(apt.status === 'Confirmed' || apt.status === 'Pending') && (
                    <button
                      onClick={() => setSelectedApt(apt)}
                      className="inline-flex items-center gap-1 bg-indigo-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
                    >
                      <FilePlus className="w-3.5 h-3.5" /> Write E-Prescription
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* E-Prescription Modal */}
      {selectedApt && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleIssuePrescription}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl"
          >
            <h3 className="font-bold text-lg text-slate-900">
              Issue E-Prescription for {selectedApt.patient?.name}
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Diagnosis</label>
              <input
                type="text"
                required
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-600">Medicines</label>
              {medicines.map((med, idx) => (
                <div key={idx} className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Medicine Name"
                    required
                    value={med.name}
                    onChange={(e) => handleMedicineChange(idx, 'name', e.target.value)}
                    className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Dosage (1-0-1)"
                    required
                    value={med.dosage}
                    onChange={(e) => handleMedicineChange(idx, 'dosage', e.target.value)}
                    className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Duration (5 days)"
                    required
                    value={med.duration}
                    onChange={(e) => handleMedicineChange(idx, 'duration', e.target.value)}
                    className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs"
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={handleAddMedicineRow}
                className="text-xs text-teal-600 font-semibold cursor-pointer"
              >
                + Add Another Medicine
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Advice / Notes</label>
              <textarea
                rows="2"
                value={advice}
                onChange={(e) => setAdvice(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedApt(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-teal-600 text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Submit & Complete
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}