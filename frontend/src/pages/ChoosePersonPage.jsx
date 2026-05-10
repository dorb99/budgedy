import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { selectPerson } from '../api/authApi.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function ChoosePersonPage() {
  const { family, setSession } = useAuth();
  const navigate = useNavigate();
  const [people, setPeople] = useState([]);
  const [loadingId, setLoadingId] = useState(null);

  useEffect(() => {
    const raw = sessionStorage.getItem('budgedy.loginPeople');
    if (raw) {
      try {
        setPeople(JSON.parse(raw));
      } catch {
        setPeople([]);
      }
    }
  }, []);

  if (!family) {
    return <Navigate to="/login" replace />;
  }

  const handleSelect = async (person) => {
    setLoadingId(person.id);
    try {
      const result = await selectPerson(family.id, person.id);
      setSession({ token: result.token, family: result.family, person: result.person });
      sessionStorage.removeItem('budgedy.loginPeople');
      navigate('/', { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.detail || 'שגיאה בבחירת משתמש');
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md card">
        <h1 className="text-xl font-bold mb-1">משפחת {family.name}</h1>
        <p className="text-gray-500 mb-6 text-sm">בחר מי אתה</p>
        {people.length === 0 ? (
          <div className="text-center text-gray-500 py-6">
            <p className="mb-4">אין עדיין בני משפחה רשומים.</p>
            <p className="text-sm">בקש מהאדמין להוסיף בני משפחה דרך דף יצירת המשפחה.</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {people.map((person) => (
              <li key={person.id}>
                <button
                  className="btn-secondary w-full justify-between text-base"
                  onClick={() => handleSelect(person)}
                  disabled={loadingId !== null}
                >
                  <span>{person.name}</span>
                  <span className="text-gray-400">←</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
