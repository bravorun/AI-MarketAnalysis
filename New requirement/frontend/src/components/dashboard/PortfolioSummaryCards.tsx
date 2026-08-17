import { Card, Grid, Typography } from '@mui/material';
import type { PortfolioSummary } from '../../api/types';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export function PortfolioSummaryCards({ summary }: { summary: PortfolioSummary }) {
  const isGain = summary.pnlPercent >= 0;
  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, sm: 4 }}>
        <Card variant="outlined" sx={{ p: 2.5 }}>
          <Typography variant="caption" color="text.secondary">Invested value</Typography>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>{currency.format(summary.totalInvested)}</Typography>
        </Card>
      </Grid>
      <Grid size={{ xs: 12, sm: 4 }}>
        <Card variant="outlined" sx={{ p: 2.5 }}>
          <Typography variant="caption" color="text.secondary">Current value</Typography>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>{currency.format(summary.totalCurrent)}</Typography>
        </Card>
      </Grid>
      <Grid size={{ xs: 12, sm: 4 }}>
        <Card variant="outlined" sx={{ p: 2.5 }}>
          <Typography variant="caption" color="text.secondary">Overall return</Typography>
          <Typography variant="h5" sx={{ fontWeight: 700 }} color={isGain ? 'success.main' : 'error.main'}>
            {isGain ? '+' : ''}{summary.pnlPercent.toFixed(2)}%
          </Typography>
        </Card>
      </Grid>
    </Grid>
  );
}
