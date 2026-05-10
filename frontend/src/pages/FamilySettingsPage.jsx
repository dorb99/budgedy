import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import CategoryEditor from '../components/CategoryEditor.jsx';
import { getFamily, updateSharedCategories } from '../api/familyApi.js';
import {
  createPerson,
  deletePerson,
  listPeople,
  updatePerson,
  updatePersonalCategories,
} from '../api/peopleApi.js';

export default function FamilySettingsPage() {
  const [family, setFamily] = useState(null);
  const [people, setPeople] = useState([]);
  const [savingShared, setSavingShared] = useState(false);
  const [savingPersonId, setSavingPersonId] = useState(null);
  const [newName, setNewName] = useState('');
  const [adding, setAdding] = useState(false);

  const refresh = async () => {
    try {
      const [fam, ppl] = await Promise.all([getFamily(), listPeople()]);
      setFamily(fam);
      setPeople(ppl);
    } catch (error) {
      toast.error('שגיאה בטעינת הגדרות');
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const saveShared = async (next) => {
    setSavingShared(true);
    try {
      const updated = await updateSharedCategories(next);
      setFamily(updated);
      toast.success('קטגוריות משותפות נשמרו');
    } catch (error) {
      toast.error('שגיאה בשמירה');
    } finally {
      setSavingShared(false);
    }
  };

  const savePersonal = async (person, next) => {
    setSavingPersonId(person.id);
    try {
      const updated = await updatePersonalCategories(person.id, next);
      setPeople((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      toast.success(`קטגוריות אישיות של ${person.name} נשמרו`);
    } catch (error) {
      toast.error('שגיאה בשמירה');
    } finally {
      setSavingPersonId(null);
    }
  };

  const handleAddPerson = async (event) => {
    event.preventDefault();
    if (!newName.trim()) return;
    setAdding(true);
    try {
      await createPerson(newName.trim());
      setNewName('');
      toast.success('בן משפחה נוסף');
      await refresh();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'שגיאה בהוספה');
    } finally {
      setAdding(false);
    }
  };

  const handleRename = async (person) => {
    const next = window.prompt('שם חדש:', person.name);
    if (!next || next.trim() === person.name) return;
    try {
      await updatePerson(person.id, { name: next.trim() });
      toast.success('השם עודכן');
      await refresh();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'שגיאה');
    }
  };

  const handleDelete = async (person) => {
    if (!window.confirm(`למחוק את ${person.name}? כל ההוצאות שהוא שילם יימחקו.`)) return;
    try {
      await deletePerson(person.id);
      toast.success('נמחק');
      await refresh();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'שגיאה');
    }
  };

  if (!family) {
    return <div className="text-gray-500">טוען...</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">הגדרות משפחה</h1>

      <section className="card space-y-4">
        <h2 className="text-lg font-semibold">בני משפחה</h2>
        {people.length === 0 ? (
          <p className="text-sm text-gray-500">אין עדיין בני משפחה.</p>
        ) : (
          <ul className="divide-y divide-gray-200">
            {people.map((person) => (
              <li key={person.id} className="py-3 flex items-center justify-between gap-3">
                <span className="font-medium">{person.name}</span>
                <div className="flex gap-2">
                  <button className="btn-secondary" onClick={() => handleRename(person)}>
                    שנה שם
                  </button>
                  <button className="btn-danger" onClick={() => handleDelete(person)}>
                    מחק
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={handleAddPerson} className="flex gap-2 pt-2 border-t border-gray-200">
          <input
            className="input"
            placeholder="שם של בן משפחה חדש"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <button type="submit" className="btn-primary" disabled={adding}>
            {adding ? 'מוסיף...' : 'הוסף'}
          </button>
        </form>
      </section>

      <section className="card">
        <h2 className="text-lg font-semibold mb-4">קטגוריות משותפות</h2>
        <CategoryEditor
          categories={family.shared_categories}
          onSave={saveShared}
          saving={savingShared}
        />
      </section>

      <section className="card space-y-6">
        <h2 className="text-lg font-semibold">קטגוריות אישיות לפי בן משפחה</h2>
        {people.map((person) => (
          <div key={person.id} className="border-t border-gray-200 pt-5 first:border-0 first:pt-0">
            <CategoryEditor
              title={person.name}
              categories={person.personal_categories}
              onSave={(next) => savePersonal(person, next)}
              saving={savingPersonId === person.id}
            />
          </div>
        ))}
      </section>
    </div>
  );
}
