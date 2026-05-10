import { formatCurrency } from '../utils/formatCurrency.js';
import { formatDate } from '../utils/formatDate.js';

export default function ExpenseTable({ expenses, onEdit, onDelete }) {
  if (expenses.length === 0) {
    return (
      <div className="card text-center text-gray-500">אין הוצאות התואמות למסננים</div>
    );
  }
  return (
    <div className="card overflow-x-auto p-0">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-50 text-gray-600 text-xs uppercase">
          <tr>
            <th className="px-3 py-2 text-start">תאריך</th>
            <th className="px-3 py-2 text-start">סכום</th>
            <th className="px-3 py-2 text-start">ארנק</th>
            <th className="px-3 py-2 text-start">מי שילם</th>
            <th className="px-3 py-2 text-start">קטגוריה</th>
            <th className="px-3 py-2 text-start">תיאור</th>
            <th className="px-3 py-2 text-start">חוזרת</th>
            <th className="px-3 py-2 text-start">פעולות</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {expenses.map((exp) => (
            <tr key={exp.id} className="hover:bg-gray-50">
              <td className="px-3 py-2 whitespace-nowrap">{formatDate(exp.expense_date)}</td>
              <td className="px-3 py-2 whitespace-nowrap font-medium">
                {formatCurrency(exp.amount)}
              </td>
              <td className="px-3 py-2">
                {exp.wallet_type === 'shared' ? 'משותף' : 'אישי'}
              </td>
              <td className="px-3 py-2">{exp.paid_by_person_name || '—'}</td>
              <td className="px-3 py-2">{exp.category_name}</td>
              <td className="px-3 py-2 max-w-xs truncate" title={exp.description}>
                {exp.description}
              </td>
              <td className="px-3 py-2">{exp.is_recurring ? 'כן' : ''}</td>
              <td className="px-3 py-2">
                <div className="flex gap-2">
                  <button className="btn-secondary !py-1 !px-2 text-xs" onClick={() => onEdit(exp)}>
                    עריכה
                  </button>
                  <button className="btn-danger !py-1 !px-2 text-xs" onClick={() => onDelete(exp)}>
                    מחיקה
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
