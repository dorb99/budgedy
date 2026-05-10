import { formatCurrency } from '../utils/formatCurrency.js';
import { formatDate } from '../utils/formatDate.js';

export default function RecentExpenses({ expenses, loading }) {
  return (
    <div className="card">
      <h2 className="text-lg font-semibold mb-4">הוצאות אחרונות שלך</h2>
      {loading ? (
        <p className="text-sm text-gray-500">טוען...</p>
      ) : expenses.length === 0 ? (
        <p className="text-sm text-gray-500">עוד אין הוצאות החודש</p>
      ) : (
        <ul className="divide-y divide-gray-100">
          {expenses.map((exp) => (
            <li key={exp.id} className="py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-medium truncate">
                  {exp.category_name}
                  {exp.description && exp.description !== exp.category_name && (
                    <span className="text-gray-500 font-normal"> — {exp.description}</span>
                  )}
                </div>
                <div className="text-xs text-gray-500 flex gap-2">
                  <span>{formatDate(exp.expense_date)}</span>
                  <span>•</span>
                  <span>{exp.wallet_type === 'shared' ? 'משותף' : 'אישי'}</span>
                  {exp.is_recurring && (
                    <>
                      <span>•</span>
                      <span>חוזרת</span>
                    </>
                  )}
                </div>
              </div>
              <span className="font-semibold whitespace-nowrap">{formatCurrency(exp.amount)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
