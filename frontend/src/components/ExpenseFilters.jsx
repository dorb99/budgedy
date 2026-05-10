const HEBREW_MONTHS = [
  'ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני',
  'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר',
];

export default function ExpenseFilters({ filters, onChange, people = [], categories = [] }) {
  const update = (key, value) => onChange({ ...filters, [key]: value });

  const yearOptions = [];
  const currentYear = new Date().getFullYear();
  for (let y = currentYear; y >= currentYear - 4; y -= 1) yearOptions.push(y);

  return (
    <div className="card grid grid-cols-1 md:grid-cols-5 gap-3">
      <div>
        <label className="label">חודש</label>
        <div className="flex gap-2">
          <select
            className="input"
            value={filters.month || ''}
            onChange={(e) => update('month', e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">הכל</option>
            {HEBREW_MONTHS.map((m, idx) => (
              <option key={m} value={idx + 1}>
                {m}
              </option>
            ))}
          </select>
          <select
            className="input"
            value={filters.year || ''}
            onChange={(e) => update('year', e.target.value ? Number(e.target.value) : null)}
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="label">סוג ארנק</label>
        <select
          className="input"
          value={filters.wallet_type || ''}
          onChange={(e) => update('wallet_type', e.target.value || null)}
        >
          <option value="">הכל</option>
          <option value="personal">אישי</option>
          <option value="shared">משותף</option>
        </select>
      </div>
      <div>
        <label className="label">מי שילם</label>
        <select
          className="input"
          value={filters.person_id || ''}
          onChange={(e) => update('person_id', e.target.value || null)}
        >
          <option value="">הכל</option>
          {people.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="label">קטגוריה</label>
        <select
          className="input"
          value={filters.category || ''}
          onChange={(e) => update('category', e.target.value || null)}
        >
          <option value="">הכל</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div className="flex items-end">
        <button
          type="button"
          className="btn-ghost"
          onClick={() =>
            onChange({
              year: currentYear,
              month: null,
              wallet_type: null,
              person_id: null,
              category: null,
            })
          }
        >
          איפוס מסננים
        </button>
      </div>
    </div>
  );
}
