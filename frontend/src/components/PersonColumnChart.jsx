import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCurrency } from '../utils/formatCurrency.js';

export default function PersonColumnChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="card text-center text-gray-500 h-64 flex items-center justify-center">
        אין נתונים להצגה
      </div>
    );
  }
  const chartData = data.map((row) => ({ name: row.person_name, total: row.total }));
  return (
    <div className="card">
      <h3 className="font-semibold mb-3">סה״כ לפי בן משפחה</h3>
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <BarChart data={chartData} margin={{ top: 10, right: 10, bottom: 10, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="name" reversed orientation="bottom" />
            <YAxis tickFormatter={(v) => formatCurrency(v)} orientation="right" />
            <Tooltip formatter={(value) => formatCurrency(value)} />
            <Bar dataKey="total" fill="#1684e8" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
