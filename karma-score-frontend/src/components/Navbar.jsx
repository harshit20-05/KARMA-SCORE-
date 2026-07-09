import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="bg-indigo-600 text-white px-6 py-3 flex items-center justify-between shadow">
      <Link to="/dashboard" className="font-semibold text-lg">Karma Score</Link>
      <div className="flex items-center gap-4 text-sm">
        <Link to="/dashboard" className="hover:underline">Dashboard</Link>
        <Link to="/karma-score" className="hover:underline">My Score</Link>
        <Link to="/disputes" className="hover:underline">Disputes</Link>
        {(user.role === 'hr' || user.role === 'manager') && (
          <Link to="/employees" className="hover:underline">Employees</Link>
        )}
        {user.role === 'hr' && (
          <>
            <Link to="/hr" className="hover:underline">HR Dashboard</Link>
            <Link to="/admin" className="hover:underline">Admin</Link>
          </>
        )}
        <span className="opacity-75">|</span>
        <span>{user.name} ({user.role})</span>
        <button
          onClick={handleLogout}
          className="bg-indigo-800 hover:bg-indigo-900 px-3 py-1 rounded transition"
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
