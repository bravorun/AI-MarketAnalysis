import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { ShareholdingData } from '../../api/types';
import { CATEGORICAL, CHART_INK } from '../../theme/chartPalette';

export function ShareholdingChart({ shareholding }: { shareholding: ShareholdingData }) {
  const data = [
    { name: 'Promoter', value: shareholding.promoterPercent },
    { name: 'Institutional', value: shareholding.institutionalPercent },
    { name: 'Public', value: shareholding.publicPercent },
  ];

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius="50%" outerRadius="85%" strokeWidth={2} stroke={CHART_INK.surface}>
          {data.map((entry, index) => (
            <Cell key={entry.name} fill={CATEGORICAL[index]} />
          ))}
        </Pie>
        <Tooltip formatter={(value) => `${Number(value).toFixed(1)}%`} />
        <Legend verticalAlign="bottom" height={32} />
      </PieChart>
    </ResponsiveContainer>
  );
}
