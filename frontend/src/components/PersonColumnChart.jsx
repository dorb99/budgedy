import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useMediaQuery } from '../hooks/useMediaQuery.js';
import { formatCurrency } from '../utils/formatCurrency.js';

export default function PersonColumnChart({ data }) {
  const isNarrow = useMediaQuery('(max-width: 639px)');

  if (!data || data.length === 0) {
    return (
      <div className="card text-center text-gray-500 h-64 flex items-center justify-center">
        אין נתונים להצגה
      </div>
    );
  }
  const chartData = data.map((row) => ({ name: row.person_name, total: row.total }));

  const margin = isNarrow
    ? { top: 12, right: 6, bottom: 8, left: 6 }
    : { top: 10, right: 12, bottom: 10, left: 8 };

  const yAxisProps = isNarrow
    ? {
        orientation: 'left',
        tickFormatter: (v) => formatCurrency(v),
        width: 44,
        tick: { fontSize: 11 },
        tickMargin: 6,
      }
    : {
        orientation: 'right',
        tickFormatter: (v) => formatCurrency(v),
        width: 56,
        tick: { fontSize: 12 },
        tickMargin: 8,
      };

  return (
    <div className="card overflow-hidden">
      <h3 className="font-semibold mb-3">סה״כ לפי בן משפחה</h3>
      <div className="min-h-[260px]" style={{ width: '100%', height: isNarrow ? 280 : 300 }}>
        <ResponsiveContainer debounce={50}>
          <BarChart data={chartData} margin={margin} barCategoryGap={isNarrow ? '28%' : '20%'}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
            <XAxis
              dataKey="name"
              reversed
              orientation="bottom"
              tick={{ fontSize: isNarrow ? 12 : 13 }}
              tickMargin={isNarrow ? 8 : 10}
              height={36}
            />
            <YAxis {...yAxisProps} />
            <Tooltip formatter={(value) => formatCurrency(value)} />
            <Bar
              dataKey="total"
              fill="#1684e8"
              radius={[6, 6, 0, 0]}
              maxBarSize={isNarrow ? 52 : 120}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
