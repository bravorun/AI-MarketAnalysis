import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { FinancialsData } from '../../api/types';
import { CATEGORICAL, CHART_INK } from '../../theme/chartPalette';

const compactCurrency = new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 });

export function FinancialsChart({ financials }: { financials: FinancialsData }) {
  const data = financials.years.map((year, i) => ({
    year,
    revenue: financials.revenue[i],
    netProfit: financials.netProfit[i],
  }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid stroke={CHART_INK.gridline} vertical={false} />
        <XAxis dataKey="year" tick={{ fill: CHART_INK.muted, fontSize: 12 }} axisLine={{ stroke: CHART_INK.baseline }} tickLine={false} />
        <YAxis tick={{ fill: CHART_INK.muted, fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v: number) => `₹${compactCurrency.format(v)}cr`} width={64} />
        <Tooltip formatter={(value) => `₹${compactCurrency.format(Number(value))} crore`} />
        <Legend />
        <Bar dataKey="revenue" name="Revenue" fill={CATEGORICAL[0]} radius={[4, 4, 0, 0]} />
        <Bar dataKey="netProfit" name="Net profit" fill={CATEGORICAL[1]} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
