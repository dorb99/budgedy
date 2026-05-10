import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import AiExpenseInput from '../components/AiExpenseInput.jsx';
import ExpenseForm from '../components/ExpenseForm.jsx';
import RecentExpenses from '../components/RecentExpenses.jsx';
import WalletSummary from '../components/WalletSummary.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getFamily } from '../api/familyApi.js';
import { listPeople } from '../api/peopleApi.js';
import { createExpense, listRecentExpenses } from '../api/expensesApi.js';
import { getDashboardSummary } from '../api/summaryApi.js';

export default function DashboardPage() {
  const { person } = useAuth();
  const [family, setFamily] = useState(null);
  const [people, setPeople] = useState([]);
  const [me, setMe] = useState(null);
  const [summary, setSummary] = useState(null);
  const [recent, setRecent] = useState([]);
  const [recentLoading, setRecentLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [aiInitial, setAiInitial] = useState(null);
  const [aiRawText, setAiRawText] = useState(null);

  const refreshSummary = useCallback(async () => {
    try {
      const data = await getDashboardSummary();
      setSummary(data);
    } catch (error) {
      toast.error('שגיאה בטעינת הסיכום');
    }
  }, []);

  const refreshRecent = useCallback(async () => {
    setRecentLoading(true);
    try {
      const data = await listRecentExpenses(5);
      setRecent(data);
    } catch (error) {
      // silently ignore
    } finally {
      setRecentLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [fam, ppl] = await Promise.all([getFamily(), listPeople()]);
        if (cancelled) return;
        setFamily(fam);
        setPeople(ppl);
        setMe(ppl.find((p) => String(p.id) === String(person?.id)) || null);
      } catch (error) {
        toast.error('שגיאה בטעינת נתוני המשפחה');
      }
    };
    load();
    refreshSummary();
    refreshRecent();
    return () => {
      cancelled = true;
    };
  }, [person?.id, refreshSummary, refreshRecent]);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await createExpense(payload);
      toast.success(payload.is_recurring ? 'הוצאה חוזרת נוצרה' : 'הוצאה נוספה');
      setAiInitial(null);
      setAiRawText(null);
      await Promise.all([refreshSummary(), refreshRecent(), reloadCategories()]);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'שגיאה בשמירה');
    } finally {
      setSubmitting(false);
    }
  };

  const reloadCategories = async () => {
    try {
      const [fam, ppl] = await Promise.all([getFamily(), listPeople()]);
      setFamily(fam);
      setPeople(ppl);
      setMe(ppl.find((p) => String(p.id) === String(person?.id)) || null);
    } catch {
      // ignore
    }
  };

  const handleAiExtracted = (data, rawText) => {
    setAiInitial({
      amount: data.amount ?? '',
      wallet_type: data.wallet_type || 'personal',
      category_name: data.category_name || '',
      description: data.description || '',
      expense_date: data.expense_date || undefined,
      is_recurring: Boolean(data.is_recurring),
    });
    setAiRawText(rawText);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1 space-y-6">
        <WalletSummary summary={summary} />
        <RecentExpenses expenses={recent} loading={recentLoading} />
      </div>
      <div className="lg:col-span-2 space-y-6">
        <AiExpenseInput onExtracted={handleAiExtracted} />
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">הוסף הוצאה</h2>
          <ExpenseForm
            family={family}
            person={me}
            people={people}
            initialValues={aiInitial}
            onSubmit={handleSubmit}
            submitting={submitting}
            source={aiInitial ? 'ai' : 'manual'}
            rawText={aiRawText}
          />
        </div>
      </div>
    </div>
  );
}
