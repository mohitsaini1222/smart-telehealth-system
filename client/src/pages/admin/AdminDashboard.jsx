import { useEffect, useState } from 'react';
import api from '../../services/api';
import {
  Users,
  Stethoscope,
  Calendar,
  ShieldCheck,
  ShieldAlert,
  Eye,
  X,
  MapPin,
  IndianRupee,
  FileText,
  ExternalLink,
} from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalDoctors: 0,
    pendingDoctors: 0,
    totalAppointments: 0,
  });
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAdminData = async () => {
    try {
      const res = await api.get('/admin/dashboard-data');
      setStats(res.data.stats);
      const doctorList = (res.data.users || []).filter((u) => u.role === 'doctor');
      setDoctors(doctorList);
    } catch (err) {
      console.error('Error loading admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleToggleVerify = async (doctorId) => {
    try {
      await api.put(`/admin/verify-doctor/${doctorId}`);
      fetchAdminData();
      setSelectedDoctor(null);
    } catch (err) {
      alert('Verification update failed');
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading Admin Panel...</div>;

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Verification & Analytics</h1>
        <p className="text-sm text-slate-500">
          Inspect doctor medical certificates and clinic infrastructure before approving.
        </p>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
          <div className="p-3 bg-teal-50 text-teal-600 rounded-lg">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total Patients</p>
            <p className="text-2xl font-bold text-slate-800">{stats.totalPatients}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
            <Stethoscope className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Registered Doctors</p>
            <p className="text-2xl font-bold text-slate-800">{stats.totalDoctors}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total Appointments</p>
            <p className="text-2xl font-bold text-slate-800">{stats.totalAppointments}</p>
          </div>
        </div>
      </div>

      {/* Doctors Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="font-bold text-slate-800">Doctor Credential & Clinic Review</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <th className="py-3 px-6">Doctor</th>
                <th className="py-3 px-6">Specialization</th>
                <th className="py-3 px-6">License No.</th>
                <th className="py-3 px-6">Status</th>
                <th className="py-3 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {doctors.map((doc) => (
                <tr key={doc._id} className="hover:bg-slate-50">
                  <td className="py-4 px-6">
                    <p className="font-semibold text-slate-800">{doc.name}</p>
                    <p className="text-xs text-slate-500">{doc.email}</p>
                  </td>
                  <td className="py-4 px-6 text-slate-600">{doc.specialization || 'Not specified'}</td>
                  <td className="py-4 px-6 font-mono text-xs text-slate-700">
                    {doc.licenseNumber || 'Not submitted'}
                  </td>
                  <td className="py-4 px-6">
                    {doc.isVerified ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                        <ShieldCheck className="w-3.5 h-3.5" /> Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700">
                        <ShieldAlert className="w-3.5 h-3.5" /> Pending Review
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-6 text-right">
                    <button
                      onClick={() => setSelectedDoctor(doc)}
                      className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-3.5 py-2 rounded-lg cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Inspect & Verify</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inspection Modal */}
      {selectedDoctor && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Credential & Clinic Inspection: Dr. {selectedDoctor.name}
                </h3>
                <p className="text-xs text-slate-500">{selectedDoctor.email}</p>
              </div>
              <button
                onClick={() => setSelectedDoctor(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Clinic & License Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl text-sm">
              <div>
                <p className="text-xs text-slate-500">Specialization & Qualification</p>
                <p className="font-semibold text-slate-800">
                  {selectedDoctor.specialization || 'N/A'} ({selectedDoctor.qualification || 'MBBS'})
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Medical License No.</p>
                <p className="font-mono font-semibold text-slate-800">
                  {selectedDoctor.licenseNumber || 'Not Provided'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Clinic Name & Address</p>
                <p className="font-semibold text-slate-800 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span>
                    {selectedDoctor.clinicName || 'N/A'} — {selectedDoctor.clinicAddress || 'N/A'}
                  </span>
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Consultation Fee & Experience</p>
                <p className="font-semibold text-slate-800 flex items-center gap-1">
                  <IndianRupee className="w-3.5 h-3.5 text-teal-600" />
                  <span>
                    {selectedDoctor.consultationFee || 0} • {selectedDoctor.experience || 'N/A'}
                  </span>
                </p>
              </div>
            </div>

            {/* Medical Certificate Preview */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-teal-600" />
                  <span>Medical Degree / Registration Certificate</span>
                </h4>
                {selectedDoctor.certificateUrl && (
                  <a
                    href={selectedDoctor.certificateUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-teal-600 hover:underline flex items-center gap-1"
                  >
                    <span>Open Full Document</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              {selectedDoctor.certificateUrl ? (
                selectedDoctor.certificateUrl.toLowerCase().endsWith('.pdf') ? (
                  <iframe
                    src={selectedDoctor.certificateUrl}
                    title="Doctor Certificate PDF"
                    className="w-full h-72 rounded-xl border border-slate-200"
                  />
                ) : (
                  <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                    <img
                      src={selectedDoctor.certificateUrl}
                      alt="Doctor Certificate"
                      className="w-full max-h-64 object-contain bg-white"
                    />
                  </div>
                )
              ) : (
                <p className="text-xs text-rose-600 bg-rose-50 p-3 rounded-lg">
                  Doctor has not uploaded any certificate yet.
                </p>
              )}
            </div>

            {/* Clinic Infrastructure Photos */}
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-slate-800">Clinic Infrastructure Photos</h4>
              {selectedDoctor.clinicPhotos && selectedDoctor.clinicPhotos.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {selectedDoctor.clinicPhotos.map((photo, index) => (
                    <img
                      key={index}
                      src={photo}
                      alt={`Clinic ${index + 1}`}
                      className="w-full h-28 object-cover rounded-lg border border-slate-200"
                    />
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-lg">
                  No clinic photos uploaded.
                </p>
              )}
            </div>

            {/* Verify / Revoke Action */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                onClick={() => setSelectedDoctor(null)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => handleToggleVerify(selectedDoctor._id)}
                className={`px-5 py-2 text-xs font-semibold text-white rounded-lg cursor-pointer ${
                  selectedDoctor.isVerified
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-teal-600 hover:bg-teal-700'
                }`}
              >
                {selectedDoctor.isVerified
                  ? 'Revoke Doctor Verification'
                  : 'Approve & Verify Doctor'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}