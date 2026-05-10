import { formatCurrency } from '../utils/formatCurrency.js';

export default function WalletSummary({ summary }) {
  if (!summary) {
    return (
      <div className="card">
        <p className="text-gray-500 text-sm">טוען סיכום...</p>
      </div>
    );
  }

  const { month_label, shared_total, personal_totals } = summary;

  return (
    <div className="card">
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="text-lg font-semibold">סיכום חודשי</h2>
        <span className="text-sm text-gray-500">{month_label}</span>
      </div>

      <div className="rounded-lg bg-brand-50 border border-brand-200 p-4 mb-4">
        <div className="text-sm text-brand-700 font-medium">ארנק משותף</div>
        <div className="text-2xl font-bold text-brand-900">{formatCurrency(shared_total)}</div>
      </div>

      <div className="space-y-2">
        <div className="text-sm text-gray-500 font-medium">ארנקים אישיים</div>
        {personal_totals.length === 0 ? (
          <p className="text-sm text-gray-400">אין נתונים</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {personal_totals.map((row) => (
              <li
                key={row.person_id}
                className="py-2 flex items-center justify-between text-sm"
              >
                <span>{row.person_name}</span>
                <span className="font-semibold">{formatCurrency(row.total)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
