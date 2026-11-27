import { Link, useNavigate } from 'react-router-dom';
import { Activity, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-teal-600 font-bold text-lg">
          <Activity className="w-6 h-6" />
          <span>Smart Tele-Health</span>
        </Link>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link
                to={`/${user.role}/dashboard`}
                className="flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-teal-600"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </Link>
              <span className="hidden sm:inline-block text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 capitalize">
                {user.role}: {user.name}
              </span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 text-xs font-medium bg-rose-50 text-rose-600 hover:bg-rose-100 px-3 py-1.5 rounded-lg cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/" className="text-sm font-medium text-slate-600 hover:text-teal-600">
                Home
              </Link>
              <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-teal-600">
                Login
              </Link>
              <Link
                to="/register"
                className="bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium px-4 py-2 rounded-lg"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}