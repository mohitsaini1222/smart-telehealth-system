import { useEffect, useState } from 'react';
import { Users, UserCheck, Calendar, ShieldCheck, CheckCircle, XCircle } from 'lucide-react';
import api from '../../services/api';

export default function AdminDashboard() {
  const [data, setData] = useState({ stats: {}, users: [] });
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/admin/dashboard-data');
      setData(res.data);
    } catch (error) {
      console.error('Error fetching admin data', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleToggleVerify = async (doctorId) => {
    try {
      await api.put(`/admin/verify-doctor/${doctorId}`);
      fetchDashboard();
    } catch (error) {
      alert('Failed to update doctor status');
    }
  };

  if (loading) return <div className="text-center mt-16 text-slate-500">Loading Admin Panel...</div>;

  const doctors = data.users.filter((u) => u.role === 'doctor');

  return (
    <div className="max-w-6xl mx-auto mt-8 px-4 pb-12 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Control Panel & Analytics</h1>
        <p className="text-sm text-slate-500">Manage doctor verifications and monitor clinic activity</p>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-teal-50 text-teal-600 rounded-lg"><Users className="w-6 h-6" /></div>
          <div>
            <p className="text-sm text-slate-500">Total Patients</p>
            <p className="text-2xl font-bold text-slate-900">{data.stats.totalPatients || 0}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg"><UserCheck className="w-6 h-6" /></div>
          <div>
            <p className="text-sm text-slate-500">Total Doctors</p>
            <p className="text-2xl font-bold text-slate-900">{data.stats.totalDoctors || 0}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg"><ShieldCheck className="w-6 h-6" /></div>
          <div>
            <p className="text-sm text-slate-500">Pending Approvals</p>
            <p className="text-2xl font-bold text-slate-900">{data.stats.pendingDoctors || 0}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-lg"><Calendar className="w-6 h-6" /></div>
          <div>
            <p className="text-sm text-slate-500">Appointments</p>
            <p className="text-2xl font-bold text-slate-900">{data.stats.totalAppointments || 0}</p>
          </div>
        </div>
      </div>

      {/* Doctor Verification Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">Doctor Verification & Management</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3">Doctor Name</th>
                <th className="px-6 py-3">Email</th>
                <th className="px-6 py-3">Specialization</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {doctors.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                    No doctors registered yet.
                  </td>
                </tr>
              ) : (
                doctors.map((doc) => (
                  <tr key={doc._id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-900">Dr. {doc.name}</td>
                    <td className="px-6 py-4 text-slate-600">{doc.email}</td>
                    <td className="px-6 py-4 text-slate-600">{doc.specialization || 'General'}</td>
                    <td className="px-6 py-4">
                      {doc.isVerified ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full">
                          <CheckCircle className="w-3.5 h-3.5" /> Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full">
                          <XCircle className="w-3.5 h-3.5" /> Pending
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleToggleVerify(doc._id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                          doc.isVerified
                            ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                            : 'bg-teal-600 text-white hover:bg-teal-700'
                        }`}
                      >
                        {doc.isVerified ? 'Revoke Approval' : 'Approve Doctor'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}