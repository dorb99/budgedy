import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import CategoryPieChart from '../components/CategoryPieChart.jsx';
import ExpenseFilters from '../components/ExpenseFilters.jsx';
import ExpenseForm from '../components/ExpenseForm.jsx';
import ExpenseTable from '../components/ExpenseTable.jsx';
import Modal from '../components/Modal.jsx';
import PersonColumnChart from '../components/PersonColumnChart.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getFamily } from '../api/familyApi.js';
import { listPeople } from '../api/peopleApi.js';
import { deleteExpense, updateExpense } from '../api/expensesApi.js';
import { getAnalysisSummary } from '../api/summaryApi.js';
import { toIsoDate } from '../utils/formatDate.js';

export default function ExpensesAnalysisPage() {
  const { person } = useAuth();
  const now = new Date();
  const [filters, setFilters] = useState({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    wallet_type: null,
    person_id: null,
    category: null,
  });
  const [data, setData] = useState({ expenses: [], by_category: [], by_person: [] });
  const [loading, setLoading] = useState(true);
  const [family, setFamily] = useState(null);
  const [people, setPeople] = useState([]);
  const [editing, setEditing] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const me = useMemo(
    () => people.find((p) => String(p.id) === String(person?.id)) || null,
    [people, person?.id]
  );

  useEffect(() => {
    if (!person?.id) return;
    setFilters((prev) => {
      if (prev.wallet_type !== 'personal') return prev;
      return { ...prev, person_id: person.id };
    });
  }, [person?.id, filters.wallet_type]);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.year && filters.month) {
        params.year = filters.year;
        params.month = filters.month;
      }
      if (filters.wallet_type) params.wallet_type = filters.wallet_type;
      if (filters.person_id) params.person_id = filters.person_id;
      if (filters.category) params.category = filters.category;
      const result = await getAnalysisSummary(params);
      setData(result);
    } catch (error) {
      toast.error('שגיאה בטעינת הנתונים');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    Promise.all([getFamily(), listPeople()])
      .then(([fam, ppl]) => {
        setFamily(fam);
        setPeople(ppl);
      })
      .catch(() => {});
  }, []);

  const filterCategories = useMemo(() => {
    const fromConfig = new Set();
    const addFromExpenses = (set) => {
      for (const e of data.expenses) {
        if (e.category_name) set.add(e.category_name);
      }
    };

    if (!filters.wallet_type) {
      family?.shared_categories?.forEach((c) => fromConfig.add(c));
      for (const p of people) {
        p.personal_categories?.forEach((c) => fromConfig.add(c));
      }
      addFromExpenses(fromConfig);
      return Array.from(fromConfig).sort();
    }

    if (filters.wallet_type === 'shared') {
      family?.shared_categories?.forEach((c) => fromConfig.add(c));
      addFromExpenses(fromConfig);
      return Array.from(fromConfig).sort();
    }

    if (filters.person_id) {
      const p = people.find((x) => String(x.id) === String(filters.person_id));
      p?.personal_categories?.forEach((c) => fromConfig.add(c));
    } else {
      for (const p of people) {
        p.personal_categories?.forEach((c) => fromConfig.add(c));
      }
    }
    addFromExpenses(fromConfig);
    return Array.from(fromConfig).sort();
  }, [filters.wallet_type, filters.person_id, family, people, data.expenses]);

  useEffect(() => {
    setFilters((prev) => ({ ...prev, category: null }));
  }, [filters.wallet_type, filters.person_id]);

  useEffect(() => {
    if (!filters.category) return;
    if (!filterCategories.includes(filters.category)) {
      setFilters((prev) => ({ ...prev, category: null }));
    }
  }, [filters.category, filterCategories]);

  const handleEdit = (expense) => {
    setEditing({
      ...expense,
      expense_date: toIsoDate(expense.expense_date),
    });
  };

  const handleDelete = async (expense) => {
    if (!window.confirm(`למחוק הוצאה של ${expense.amount} ₪?`)) return;
    try {
      await deleteExpense(expense.id);
      toast.success('ההוצאה נמחקה');
      refresh();
    } catch (error) {
      toast.error('שגיאה במחיקה');
    }
  };

  const submitEdit = async (payload) => {
    if (!editing) return;
    setSavingEdit(true);
    try {
      const updatePayload = {
        amount: payload.amount,
        wallet_type: payload.wallet_type,
        category_name: payload.category_name,
        description: payload.description,
        expense_date: payload.expense_date,
        is_recurring: payload.is_recurring,
        paid_by_person_id: payload.paid_by_person_id,
      };
      await updateExpense(editing.id, updatePayload);
      toast.success('עודכן');
      setEditing(null);
      refresh();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'שגיאה בעדכון');
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">ניתוח הוצאות</h1>
      <ExpenseFilters
        filters={filters}
        onChange={setFilters}
        people={people}
        categories={filterCategories}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <CategoryPieChart data={data.by_category} />
        <PersonColumnChart data={data.by_person} />
      </div>
      {loading ? (
        <div className="card text-gray-500">טוען...</div>
      ) : (
        <ExpenseTable expenses={data.expenses} onEdit={handleEdit} onDelete={handleDelete} />
      )}

      <Modal open={Boolean(editing)} title="עריכת הוצאה" onClose={() => setEditing(null)}>
        {editing && (
          <ExpenseForm
            family={family}
            person={me}
            people={people}
            submitLabel="שמור שינויים"
            submitting={savingEdit}
            resetAfterSubmit={false}
            initialValues={{
              amount: editing.amount,
              wallet_type: editing.wallet_type,
              category_name: editing.category_name,
              description: editing.description,
              expense_date: editing.expense_date,
              is_recurring: editing.is_recurring,
              paid_by_person_id: editing.paid_by_person_id,
            }}
            onSubmit={submitEdit}
          />
        )}
      </Modal>
    </div>
  );
}
