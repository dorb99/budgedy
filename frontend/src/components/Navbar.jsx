import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import PersonSwitcher from './PersonSwitcher.jsx';

const navLinkClass = ({ isActive }) =>
  `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
    isActive ? 'bg-brand-600 text-white' : 'text-gray-700 hover:bg-gray-100'
  }`;

export default function Navbar() {
  const { logout, family } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4 flex-wrap">
        <Link to="/" className="text-xl font-bold text-brand-700">
          Budgedy
        </Link>
        <span className="text-sm text-gray-500">משפחת {family?.name}</span>
        <nav className="flex items-center gap-1 me-auto">
          <NavLink to="/" end className={navLinkClass}>
            דשבורד
          </NavLink>
          <NavLink to="/expenses" className={navLinkClass}>
            ניתוח הוצאות
          </NavLink>
          <NavLink to="/settings" className={navLinkClass}>
            הגדרות משפחה
          </NavLink>
        </nav>
        <PersonSwitcher />
        <button onClick={handleLogout} className="btn-ghost">
          התנתק
        </button>
      </div>
    </header>
  );
}
