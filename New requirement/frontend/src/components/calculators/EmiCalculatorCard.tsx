import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button, Card, CardContent, Divider, Grid, Stack, TextField, Typography } from '@mui/material';
import { calculateEmi } from '../../api/calculators';
import type { EmiResult } from '../../api/types';
import { extractErrorMessage } from '../../api/client';
import { ErrorState } from '../common/ErrorState';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export function EmiCalculatorCard() {
  const [loanAmount, setLoanAmount] = useState('2500000');
  const [annualInterestRate, setAnnualInterestRate] = useState('8.5');
  const [tenureYears, setTenureYears] = useState('20');
  const [result, setResult] = useState<EmiResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const response = await calculateEmi(Number(loanAmount), Number(annualInterestRate), Number(tenureYears));
      setResult(response);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not calculate EMI.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="h6" sx={{ fontWeight: 700 }} gutterBottom>
          EMI / Loan Calculator
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Estimate your monthly loan repayment and total interest.
        </Typography>

        <Stack component="form" onSubmit={handleSubmit} spacing={2} sx={{ mt: 2 }}>
          <TextField
            label="Loan amount (₹)"
            type="number"
            value={loanAmount}
            onChange={(e) => setLoanAmount(e.target.value)}
            slotProps={{ htmlInput: { min: 1 } }}
            required
          />
          <TextField
            label="Annual interest rate (%)"
            type="number"
            value={annualInterestRate}
            onChange={(e) => setAnnualInterestRate(e.target.value)}
            slotProps={{ htmlInput: { min: 0, step: 0.1 } }}
            required
          />
          <TextField
            label="Loan tenure (years)"
            type="number"
            value={tenureYears}
            onChange={(e) => setTenureYears(e.target.value)}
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
                <Typography variant="caption" color="text.secondary">Monthly EMI</Typography>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{currency.format(result.monthlyEmi)}</Typography>
              </Grid>
              <Grid size={4}>
                <Typography variant="caption" color="text.secondary">Total interest</Typography>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }} color="error.main">{currency.format(result.totalInterest)}</Typography>
              </Grid>
              <Grid size={4}>
                <Typography variant="caption" color="text.secondary">Total payment</Typography>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{currency.format(result.totalPayment)}</Typography>
              </Grid>
            </Grid>
          </>
        )}
      </CardContent>
    </Card>
  );
}
