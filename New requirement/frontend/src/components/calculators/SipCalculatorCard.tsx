import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button, Card, CardContent, Divider, Grid, Stack, TextField, Typography } from '@mui/material';
import { calculateSip } from '../../api/calculators';
import type { SipResult } from '../../api/types';
import { extractErrorMessage } from '../../api/client';
import { ErrorState } from '../common/ErrorState';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export function SipCalculatorCard() {
  const [monthlyInvestment, setMonthlyInvestment] = useState('10000');
  const [annualReturnPercent, setAnnualReturnPercent] = useState('12');
  const [years, setYears] = useState('10');
  const [result, setResult] = useState<SipResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const response = await calculateSip(Number(monthlyInvestment), Number(annualReturnPercent), Number(years));
      setResult(response);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not calculate SIP returns.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="h6" sx={{ fontWeight: 700 }} gutterBottom>
          SIP Calculator
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Estimate the future value of a monthly systematic investment plan.
        </Typography>

        <Stack component="form" onSubmit={handleSubmit} spacing={2} sx={{ mt: 2 }}>
          <TextField
            label="Monthly investment (₹)"
            type="number"
            value={monthlyInvestment}
            onChange={(e) => setMonthlyInvestment(e.target.value)}
            slotProps={{ htmlInput: { min: 1 } }}
            required
          />
          <TextField
            label="Expected annual return (%)"
            type="number"
            value={annualReturnPercent}
            onChange={(e) => setAnnualReturnPercent(e.target.value)}
            slotProps={{ htmlInput: { min: 0, step: 0.1 } }}
            required
          />
          <TextField
            label="Investment period (years)"
            type="number"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            slotProps={{ htmlInput: { min: 1 } }}
            required
          />
          <Button type="submit" variant="contained" disabled={submitting}>
            {submitting ? 'Calculating…' : 'Calculate'}
          </Button>
        </Stack>

        {error && (
          <Stack sx={{ mt: 2 }}>
            <ErrorState message={error} />
          </Stack>
        )}

        {result && (
          <>
            <Divider sx={{ my: 2 }} />
            <Grid container spacing={2}>
              <Grid size={4}>
                <Typography variant="caption" color="text.secondary">Invested</Typography>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{currency.format(result.investedAmount)}</Typography>
              </Grid>
              <Grid size={4}>
                <Typography variant="caption" color="text.secondary">Est. gain</Typography>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }} color="success.main">{currency.format(result.estimatedGain)}</Typography>
              </Grid>
              <Grid size={4}>
                <Typography variant="caption" color="text.secondary">Total corpus</Typography>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{currency.format(result.totalCorpus)}</Typography>
              </Grid>
            </Grid>
          </>
        )}
      </CardContent>
    </Card>
  );
}
