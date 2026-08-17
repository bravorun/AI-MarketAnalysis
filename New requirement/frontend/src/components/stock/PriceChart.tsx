import { useState } from 'react';
import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { PriceHistory } from '../../api/types';
import { CHART_INK, SEQUENTIAL_BLUE } from '../../theme/chartPalette';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

type Period = 'daily' | 'weekly' | 'monthly';

export function PriceChart({ history }: { history: PriceHistory }) {
  const [period, setPeriod] = useState<Period>('daily');
  const series = history[period];

  return (
    <div>
      <ToggleButtonGroup
        size="small"
        exclusive
        value={period}
        onChange={(_, value) => value && setPeriod(value)}
        sx={{ mb: 1 }}
      >
        <ToggleButton value="daily">Daily</ToggleButton>
        <ToggleButton value="weekly">Weekly</ToggleButton>
        <ToggleButton value="monthly">Monthly</ToggleButton>
      </ToggleButtonGroup>

      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={series} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke={CHART_INK.gridline} vertical={false} />
          <XAxis dataKey="label" tick={{ fill: CHART_INK.muted, fontSize: 12 }} axisLine={{ stroke: CHART_INK.baseline }} tickLine={false} />
          <YAxis
            tick={{ fill: CHART_INK.muted, fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            domain={['auto', 'auto']}
            tickFormatter={(v: number) => currency.format(v)}
            width={80}
          />
          <Tooltip formatter={(value) => currency.format(Number(value))} cursor={{ stroke: CHART_INK.baseline, strokeWidth: 1 }} />
          <Line type="monotone" dataKey="price" stroke={SEQUENTIAL_BLUE[450]} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
