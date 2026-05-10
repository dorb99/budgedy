import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useMediaQuery } from '../hooks/useMediaQuery.js';
import { formatCurrency } from '../utils/formatCurrency.js';

const COLORS = [
  '#1684e8', '#0a68c6', '#3a9ff7', '#7ec0fb', '#0e4684',
  '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899',
];

export default function CategoryPieChart({ data }) {
  const isNarrow = useMediaQuery('(max-width: 639px)');

  if (!data || data.length === 0) {
    return (
      <div className="card text-center text-gray-500 h-64 flex items-center justify-center">
        אין נתונים להצגה
      </div>
    );
  }
  const chartData = data.map((row) => ({ name: row.category_name, value: row.total }));

  const pieMargin = isNarrow
    ? { top: 4, right: 4, bottom: 4, left: 4 }
    : { top: 8, right: 8, bottom: 8, left: 8 };

  return (
    <div className="card overflow-hidden">
      <h3 className="font-semibold mb-3">פילוח לפי קטגוריה</h3>
      <div
        className="min-h-[280px] sm:min-h-[300px]"
        style={{ width: '100%', height: isNarrow ? 340 : 300 }}
      >
        <ResponsiveContainer debounce={50}>
          <PieChart margin={pieMargin}>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy={isNarrow ? '42%' : '50%'}
              outerRadius={isNarrow ? '42%' : 100}
              paddingAngle={isNarrow ? 2 : 0}
              label={
                isNarrow
                  ? false
                  : (entry) => entry.name
              }
              labelLine={!isNarrow}
            >
              {chartData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => formatCurrency(value)} />
            <Legend
              layout={isNarrow ? 'vertical' : 'horizontal'}
              verticalAlign="bottom"
              align="center"
              wrapperStyle={
                isNarrow
                  ? {
                      direction: 'rtl',
                      fontSize: 12,
                      lineHeight: '1.5',
                      paddingTop: 8,
                      width: '100%',
                    }
                  : { direction: 'rtl', fontSize: 13 }
              }
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
