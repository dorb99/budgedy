import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { formatCurrency } from '../utils/formatCurrency.js';

const COLORS = [
  '#1684e8', '#0a68c6', '#3a9ff7', '#7ec0fb', '#0e4684',
  '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899',
];

export default function CategoryPieChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="card text-center text-gray-500 h-64 flex items-center justify-center">
        אין נתונים להצגה
      </div>
    );
  }
  const chartData = data.map((row) => ({ name: row.category_name, value: row.total }));
  return (
    <div className="card">
      <h3 className="font-semibold mb-3">פילוח לפי קטגוריה</h3>
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label={(entry) => entry.name}
            >
              {chartData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => formatCurrency(value)} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
