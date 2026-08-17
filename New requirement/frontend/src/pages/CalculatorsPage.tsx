import { Container, Grid, Stack, Typography } from '@mui/material';
import { SipCalculatorCard } from '../components/calculators/SipCalculatorCard';
import { EmiCalculatorCard } from '../components/calculators/EmiCalculatorCard';

export function CalculatorsPage() {
  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Stack spacing={1} sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>Financial Calculators</Typography>
        <Typography variant="body1" color="text.secondary">
          Plan your investments and loans — no account required.
        </Typography>
      </Stack>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <SipCalculatorCard />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <EmiCalculatorCard />
        </Grid>
      </Grid>
    </Container>
  );
}
