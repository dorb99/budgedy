import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext.jsx';
import { listPeople } from '../api/peopleApi.js';
import { switchPerson } from '../api/authApi.js';

export default function PersonSwitcher() {
  const { person, setSession } = useAuth();
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    listPeople()
      .then(setPeople)
      .catch(() => {});
  }, []);

  const onChange = async (event) => {
    const personId = event.target.value;
    if (!personId || String(personId) === String(person?.id)) return;
    setLoading(true);
    try {
      const result = await switchPerson(personId);
      setSession({ token: result.token, person: result.person });
      toast.success(`עברת ל${result.person.name}`);
    } catch (error) {
      toast.error('שגיאה בהחלפת משתמש');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-gray-500">משתמש נוכחי:</span>
      <select
        value={person?.id || ''}
        onChange={onChange}
        disabled={loading}
        className="input !py-1 !w-auto"
      >
        {people.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
    </div>
  );
}
