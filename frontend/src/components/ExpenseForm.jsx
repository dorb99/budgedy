import { useEffect, useMemo, useState } from 'react';
import { toIsoDate } from '../utils/formatDate.js';

const todayIso = () => toIsoDate(new Date());

const emptyState = () => ({
  amount: '',
  wallet_type: 'personal',
  category_name: '',
  description: '',
  expense_date: todayIso(),
  is_recurring: false,
  paid_by_person_id: '',
});

export default function ExpenseForm({
  family,
  person,
  people = [],
  initialValues,
  onSubmit,
  submitLabel = 'הוסף הוצאה',
  submitting = false,
  source = 'manual',
  rawText = null,
  resetAfterSubmit = true,
  showPayerForShared = true,
}) {
  const [values, setValues] = useState(() => ({ ...emptyState(), ...(initialValues || {}) }));

  useEffect(() => {
    if (initialValues) {
      setValues((prev) => ({ ...emptyState(), ...prev, ...initialValues }));
    }
  }, [initialValues]);

  const personalCategories = person?.personal_categories || [];
  const sharedCategories = family?.shared_categories || [];

  const categories = useMemo(
    () => (values.wallet_type === 'shared' ? sharedCategories : personalCategories),
    [values.wallet_type, sharedCategories, personalCategories]
  );

  const showCustomCategory = values.category_name && !categories.includes(values.category_name);

  const handleChange = (key) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setValues((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'wallet_type' && value === 'personal') {
        next.paid_by_person_id = person?.id || '';
      }
      if (key === 'wallet_type') {
        const allowed = value === 'shared' ? sharedCategories : personalCategories;
        if (prev.category_name && !allowed.includes(prev.category_name)) {
          next.category_name = '';
        }
      }
      return next;
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const amount = Number(values.amount);
    if (!amount || amount <= 0) return;
    const category = (values.category_name || '').trim();
    if (!category) return;

    const payload = {
      amount,
      wallet_type: values.wallet_type,
      category_name: category,
      description: (values.description || '').trim() || category,
      expense_date: values.expense_date || todayIso(),
      is_recurring: Boolean(values.is_recurring),
      source,
      raw_text: rawText,
      paid_by_person_id:
        values.wallet_type === 'shared' && values.paid_by_person_id
          ? values.paid_by_person_id
          : person?.id,
    };

    await onSubmit(payload);
    if (resetAfterSubmit) {
      setValues(emptyState());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="label" htmlFor="amount">סכום (₪)</label>
          <input
            id="amount"
            type="number"
            min="0"
            step="0.01"
            className="input"
            value={values.amount}
            onChange={handleChange('amount')}
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="expense_date">תאריך</label>
          <input
            id="expense_date"
            type="date"
            className="input"
            value={values.expense_date}
            onChange={handleChange('expense_date')}
            required
          />
        </div>
      </div>

      <div>
        <label className="label">סוג ארנק</label>
        <div className="flex gap-2">
          {['personal', 'shared'].map((wt) => (
            <button
              key={wt}
              type="button"
              onClick={() => handleChange('wallet_type')({ target: { value: wt } })}
              className={`btn flex-1 ${
                values.wallet_type === wt
                  ? 'bg-brand-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              {wt === 'personal' ? 'אישי' : 'משותף'}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="label" htmlFor="category">קטגוריה</label>
        <input
          id="category"
          list="category-options"
          className="input"
          value={values.category_name}
          onChange={handleChange('category_name')}
          required
        />
        <datalist id="category-options">
          {categories.map((cat) => (
            <option key={cat} value={cat} />
          ))}
        </datalist>
        {showCustomCategory && (
          <p className="text-xs text-gray-500 mt-1">
            קטגוריה חדשה — תיווסף אוטומטית בעת השמירה
          </p>
        )}
      </div>

      <div>
        <label className="label" htmlFor="description">תיאור (אופציונלי)</label>
        <input
          id="description"
          className="input"
          value={values.description}
          onChange={handleChange('description')}
        />
      </div>

      {values.wallet_type === 'shared' && showPayerForShared && people.length > 0 && (
        <div>
          <label className="label" htmlFor="payer">מי שילם?</label>
          <select
            id="payer"
            className="input"
            value={values.paid_by_person_id || person?.id || ''}
            onChange={handleChange('paid_by_person_id')}
          >
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={values.is_recurring}
          onChange={handleChange('is_recurring')}
          className="w-4 h-4"
        />
        הוצאה חוזרת (תיווצר אוטומטית בכל חודש עד סוף השנה)
      </label>

      <button type="submit" className="btn-primary w-full" disabled={submitting}>
        {submitting ? 'שומר...' : submitLabel}
      </button>
    </form>
  );
}
