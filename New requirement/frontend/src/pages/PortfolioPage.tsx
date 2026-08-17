import { useEffect, useState } from 'react';
import { Box, Button, Card, Container, Grid, Stack, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import * as portfolioApi from '../api/portfolio';
import type { Holding } from '../api/types';
import { extractErrorMessage } from '../api/client';
import { LoadingSpinner } from '../components/common/LoadingState';
import { ErrorState } from '../components/common/ErrorState';
import { HoldingsTable } from '../components/portfolio/HoldingsTable';
import { AllocationChart } from '../components/portfolio/AllocationChart';
import { AddHoldingDialog } from '../components/portfolio/AddHoldingDialog';

export function PortfolioPage() {
  const [holdings, setHoldings] = useState<Holding[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  const load = () => {
    setLoading(true);
    portfolioApi
      .getMyHoldings()
      .then(setHoldings)
      .catch((err) => setError(extractErrorMessage(err, 'Could not load your portfolio.')))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleAdd = async (symbol: string, shares: number, avgPrice: number) => {
    await portfolioApi.addHolding(symbol, shares, avgPrice);
    load();
  };

  const handleDelete = async (id: number) => {
    setHoldings((prev) => prev?.filter((h) => h.id !== id) ?? prev);
    try {
      await portfolioApi.deleteHolding(id);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not remove this holding.'));
      load();
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>My Portfolio</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
          Add holding
        </Button>
      </Stack>

      {loading && <LoadingSpinner />}
      {!loading && error && <ErrorState title="Portfolio unavailable" message={error} />}

      {!loading && holdings && holdings.length === 0 && (
        <Card variant="outlined" sx={{ p: 5, textAlign: 'center' }}>
          <Typography variant="h6" gutterBottom>No holdings yet</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Add your first stock position to start tracking performance.
          </Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
            Add holding
          </Button>
        </Card>
      )}

      {!loading && holdings && holdings.length > 0 && (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 7 }}>
            <Card variant="outlined" sx={{ p: 2 }}>
              <HoldingsTable holdings={holdings} onDelete={handleDelete} />
            </Card>
          </Grid>
          <Grid size={{ xs: 12, md: 5 }}>
            <Card variant="outlined" sx={{ p: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>Allocation</Typography>
              <Box>
                <AllocationChart holdings={holdings} />
              </Box>
            </Card>
          </Grid>
        </Grid>
      )}

      <AddHoldingDialog open={dialogOpen} onClose={() => setDialogOpen(false)} onAdd={handleAdd} />
    </Container>
  );
}
