
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, logout } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const userData = await login(email, password);

      if (userData.role !== 'admin') {
        logout();
        setError('Access denied! Admin account required.');
        return;
      }

      navigate('/admin/dashboard');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Invalid email or password'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-14 bg-white p-8 rounded-xl shadow-sm border border-slate-200">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-slate-900">
          Admin Login
        </h2>

        <p className="text-sm text-slate-500 mt-2">
          Sign in to manage Smart Tele-Health System
        </p>
      </div>

      {error && (
        <div className="bg-rose-50 text-rose-600 text-sm p-3 rounded-lg mb-4 border border-rose-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Admin Email
          </label>

          <input
            type="email"
            required
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            placeholder="Enter admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Password
          </label>

          <input
            type="password"
            required
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            placeholder="Enter admin password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-slate-900 text-white py-2.5 rounded-lg font-medium hover:bg-slate-800 disabled:opacity-50"
        >
          {loading ? 'Signing in...' : 'Admin Login'}
        </button>
      </form>

      <p className="text-sm text-center text-slate-600 mt-6">
        <Link to="/login" className="text-teal-600 hover:underline">
          Back to User Login
        </Link>
      </p>
    </div>
  );
}
