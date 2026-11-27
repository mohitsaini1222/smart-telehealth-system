import { Link } from 'react-router-dom';
import {
  Activity,
  CalendarCheck,
  FileText,
  ShieldCheck,
  Stethoscope,
  Video,
  Building2,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="bg-slate-50 text-slate-900">
      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 pt-12 pb-16 md:pt-20 md:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-700 text-xs font-semibold">
              <Activity className="w-3.5 h-3.5" /> Smart Tele-Health & Clinic Management System
            </span>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 leading-tight">
              Modern Healthcare &{' '}
              <span className="text-teal-600">Smart Clinic</span> Appointments
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              Book verified doctors for in-clinic visits or online tele-consultations, explore clinic profiles & photos, and access your digital E-Prescriptions anytime.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              {user ? (
                <Link
                  to={`/${user.role}/dashboard`}
                  className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-6 py-3.5 rounded-xl font-semibold text-sm shadow-sm transition"
                >
                  Go to My Dashboard <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-6 py-3.5 rounded-xl font-semibold text-sm shadow-sm transition"
                  >
                    Book Appointment Now <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 px-6 py-3.5 rounded-xl font-semibold text-sm transition"
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-4 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-teal-600" /> Admin Verified Doctors
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-teal-600" /> Zero Double-Booking
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-teal-600" /> Printable E-Prescriptions
              </span>
            </div>
          </div>

          {/* Right Side Visual Card */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-lg space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-semibold text-teal-600 uppercase">3-Tier Smart Portal</p>
                <h3 className="text-lg font-bold text-slate-900">Role-Based Healthcare Ecosystem</h3>
              </div>
              <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                <Stethoscope className="w-6 h-6" />
              </div>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                <Building2 className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm text-slate-900">Patient Portal</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Search clinics, view doctor profiles & photos, book slots, and download PDF prescriptions.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                <Video className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm text-slate-900">Doctor & Clinic Portal</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Manage clinic profile, confirm patient visits, and generate digital E-Prescriptions.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm text-slate-900">Admin Verification & Analytics</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Verify doctor credentials and monitor real-time clinic & appointment statistics.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="bg-white border-t border-slate-200 py-14">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">How The Platform Works</h2>
            <p className="text-sm text-slate-600 mt-2">
              Simple 3-step workflow connecting patients, doctors, and clinic administrators
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
              <div className="w-10 h-10 rounded-lg bg-teal-600 text-white flex items-center justify-center font-bold">
                1
              </div>
              <h3 className="font-bold text-slate-900 pt-1">Explore Verified Clinics</h3>
              <p className="text-sm text-slate-600">
                Search doctors by specialty or city, check clinic locations, fees, photos, and patient reviews.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
              <div className="w-10 h-10 rounded-lg bg-teal-600 text-white flex items-center justify-center font-bold">
                2
              </div>
              <h3 className="font-bold text-slate-900 pt-1">Book Conflict-Free Slot</h3>
              <p className="text-sm text-slate-600">
                Choose In-Clinic Visit or Online Tele-Consultation with automatic double-booking prevention.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
              <div className="w-10 h-10 rounded-lg bg-teal-600 text-white flex items-center justify-center font-bold">
                3
              </div>
              <h3 className="font-bold text-slate-900 pt-1">Digital Medical Vault</h3>
              <p className="text-sm text-slate-600">
                Receive verified digital prescriptions directly in your account and print or save as PDF anytime.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-6 text-center text-xs">
        <p>© {new Date().getFullYear()} Smart Tele-Health & Clinic Management System • BCA Major Project</p>
      </footer>
    </div>
  );
}