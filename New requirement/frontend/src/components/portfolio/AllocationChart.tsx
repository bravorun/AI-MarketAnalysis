import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { Holding } from '../../api/types';
import { categoricalColor, CHART_INK } from '../../theme/chartPalette';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

/** Fold anything past 7 named slots into "Other" — the categorical palette validates 8 slots, reserve one for it. */
function toChartData(holdings: Holding[]) {
  const sorted = [...holdings].sort((a, b) => b.currentValue - a.currentValue);
  const top = sorted.slice(0, 7);
  const rest = sorted.slice(7);
  const otherValue = rest.reduce((sum, h) => sum + h.currentValue, 0);
  const data = top.map((h) => ({ name: h.symbol, value: h.currentValue }));
  if (otherValue > 0) {
    data.push({ name: 'Other', value: otherValue });
  }
  return data;
}

export function AllocationChart({ holdings }: { holdings: Holding[] }) {
  const data = toChartData(holdings);

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius="55%"
          outerRadius="85%"
          paddingAngle={2}
          strokeWidth={2}
          stroke={CHART_INK.surface}
        >
          {data.map((entry, index) => (
            <Cell key={entry.name} fill={categoricalColor(index)} />
          ))}
        </Pie>
        <Tooltip formatter={(value) => currency.format(Number(value))} />
        <Legend verticalAlign="bottom" height={36} />
      </PieChart>
    </ResponsiveContainer>
  );
}
