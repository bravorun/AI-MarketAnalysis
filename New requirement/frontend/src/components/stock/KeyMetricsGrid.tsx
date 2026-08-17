import { Grid, Typography } from '@mui/material';
import type { FinancialRatios, KeyMetrics } from '../../api/types';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const compactCurrency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', notation: 'compact', maximumFractionDigits: 1 });

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <Grid size={{ xs: 6, sm: 4, md: 3 }}>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>{label}</Typography>
      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{value}</Typography>
    </Grid>
  );
}

export function KeyMetricsGrid({ metrics, ratios }: { metrics: KeyMetrics; ratios: FinancialRatios }) {
  return (
    <Grid container spacing={2.5}>
      <Metric label="P/E ratio" value={metrics.peRatio.toFixed(1)} />
      <Metric label="P/B ratio" value={metrics.pbRatio.toFixed(1)} />
      <Metric label="Market cap" value={compactCurrency.format(metrics.marketCap)} />
      <Metric label="EPS (TTM)" value={currency.format(metrics.epsTtm)} />
      <Metric label="Dividend yield" value={`${metrics.dividendYieldPercent.toFixed(2)}%`} />
      <Metric label="52-week high" value={currency.format(metrics.week52High)} />
      <Metric label="52-week low" value={currency.format(metrics.week52Low)} />
      <Metric label="ROE" value={`${ratios.roe.toFixed(1)}%`} />
      <Metric label="ROCE" value={`${ratios.roce.toFixed(1)}%`} />
      <Metric label="Debt/Equity" value={ratios.debtToEquity.toFixed(2)} />
      <Metric label="Current ratio" value={ratios.currentRatio.toFixed(2)} />
      <Metric label="Net margin" value={`${ratios.netProfitMarginPercent.toFixed(1)}%`} />
    </Grid>
  );
}
