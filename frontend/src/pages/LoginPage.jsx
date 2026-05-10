import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { loginFamily } from '../api/authApi.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const [familyName, setFamilyName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setSession, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!familyName.trim() || !password) return;
    setLoading(true);
    try {
      const result = await loginFamily(familyName.trim(), password);
      setSession({ family: result.family, person: null, token: null });
      sessionStorage.setItem('budgedy.loginPeople', JSON.stringify(result.people));
      navigate('/choose-person', { replace: true });
    } catch (error) {
      const detail = error.response?.data?.detail || 'שגיאה בהתחברות';
      toast.error(detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md card">
        <h1 className="text-2xl font-bold text-brand-700 mb-1">Budgedy</h1>
        <p className="text-gray-500 mb-6 text-sm">מעקב הוצאות משפחתי פרטי</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label" htmlFor="family-name">
              שם משפחה
            </label>
            <input
              id="family-name"
              className="input"
              value={familyName}
              onChange={(e) => setFamilyName(e.target.value)}
              autoFocus
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="password">
              סיסמה
            </label>
            <input
              id="password"
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'מתחבר...' : 'התחבר'}
          </button>
        </form>
      </div>
    </div>
  );
}
