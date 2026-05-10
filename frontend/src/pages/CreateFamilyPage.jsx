import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  createAdminFamily,
  deleteAdminFamily,
  listAdminFamilies,
  verifyAdminPasskey,
} from '../api/adminApi.js';
import { getAdminToken, setAdminToken } from '../api/client.js';

export default function CreateFamilyPage() {
  const [verified, setVerified] = useState(Boolean(getAdminToken()));
  const [passkey, setPasskey] = useState('');
  const [loading, setLoading] = useState(false);

  if (!verified) {
    return (
      <PasskeyForm
        passkey={passkey}
        setPasskey={setPasskey}
        loading={loading}
        setLoading={setLoading}
        onSuccess={() => setVerified(true)}
      />
    );
  }

  return (
    <FamilyManager
      onLogout={() => {
        setAdminToken(null);
        setVerified(false);
      }}
    />
  );
}

function PasskeyForm({ passkey, setPasskey, loading, setLoading, onSuccess }) {
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!passkey.trim()) return;
    setLoading(true);
    try {
      await verifyAdminPasskey(passkey.trim());
      onSuccess();
      toast.success('זוהית כאדמין');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'קוד אדמין שגוי');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md card">
        <h1 className="text-xl font-bold mb-1">ניהול משפחות</h1>
        <p className="text-gray-500 mb-6 text-sm">הזן את קוד האדמין כדי להמשיך</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label" htmlFor="admin-passkey">
              קוד אדמין
            </label>
            <input
              id="admin-passkey"
              type="password"
              className="input"
              value={passkey}
              onChange={(e) => setPasskey(e.target.value)}
              autoFocus
              required
            />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'מאמת...' : 'אמת'}
          </button>
        </form>
      </div>
    </div>
  );
}

function FamilyManager({ onLogout }) {
  const [families, setFamilies] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [members, setMembers] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    listAdminFamilies()
      .then(setFamilies)
      .catch((e) => toast.error(e.response?.data?.detail || 'שגיאה בטעינת משפחות'));
  }, [refreshKey]);

  const submit = async (overwrite) => {
    setSubmitting(true);
    setError(null);
    try {
      const memberList = members
        .split(/[\n,]/)
        .map((m) => m.trim())
        .filter(Boolean);
      await createAdminFamily({
        name: name.trim(),
        password,
        member_names: memberList,
        overwrite,
      });
      toast.success(`משפחה "${name}" נוצרה`);
      setName('');
      setPassword('');
      setMembers('');
      setRefreshKey((k) => k + 1);
    } catch (err) {
      if (err.response?.status === 409) {
        setError('exists');
      } else {
        toast.error(err.response?.data?.detail || 'שגיאה ביצירת משפחה');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    submit(false);
  };

  const handleDelete = async (family) => {
    if (!window.confirm(`למחוק את משפחת ${family.name}? פעולה זו תמחק גם את כל ההוצאות והאנשים.`)) {
      return;
    }
    try {
      await deleteAdminFamily(family.id);
      toast.success('המשפחה נמחקה');
      setRefreshKey((k) => k + 1);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'שגיאה במחיקה');
    }
  };

  return (
    <div className="min-h-screen px-4 py-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">ניהול משפחות</h1>
          <button onClick={onLogout} className="btn-ghost">
            התנתק מאדמין
          </button>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold mb-4">צור משפחה חדשה</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label" htmlFor="name">שם משפחה</label>
              <input
                id="name"
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="pw">סיסמה</label>
              <input
                id="pw"
                type="text"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="members">בני משפחה (שם אחד בכל שורה או מופרדים בפסיק)</label>
              <textarea
                id="members"
                className="input"
                rows={3}
                placeholder="דור&#10;נועה&#10;אחר"
                value={members}
                onChange={(e) => setMembers(e.target.value)}
              />
            </div>
            {error === 'exists' ? (
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-4 space-y-3">
                <p className="text-sm text-amber-800">
                  משפחה עם שם זה כבר קיימת. למחוק את הישנה וליצור חדשה?
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={() => submit(true)}
                    disabled={submitting}
                  >
                    מחק וצור מחדש
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setError(null)}
                  >
                    בטל
                  </button>
                </div>
              </div>
            ) : (
              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? 'יוצר...' : 'צור משפחה'}
              </button>
            )}
          </form>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold mb-4">משפחות קיימות</h2>
          {families.length === 0 ? (
            <p className="text-gray-500 text-sm">אין משפחות עדיין.</p>
          ) : (
            <ul className="divide-y divide-gray-200">
              {families.map((fam) => (
                <li key={fam.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-medium">{fam.name}</div>
                    <div className="text-xs text-gray-500">{fam.members_count} בני משפחה</div>
                  </div>
                  <button className="btn-danger" onClick={() => handleDelete(fam)}>
                    מחק
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
