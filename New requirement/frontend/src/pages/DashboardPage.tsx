import { useEffect, useState } from 'react';
import { Container, Grid, Stack, Typography } from '@mui/material';
import { getDashboard } from '../api/dashboard';
import type { DashboardResponse } from '../api/types';
import { extractErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { PortfolioSummaryCards } from '../components/dashboard/PortfolioSummaryCards';
import { DashboardPanel } from '../components/dashboard/DashboardPanel';
import { IndicesGrid } from '../components/dashboard/IndicesGrid';
import { NewsFeed } from '../components/dashboard/NewsFeed';
import { RecommendationsTable } from '../components/dashboard/RecommendationsTable';
import { AdviceCard } from '../components/dashboard/AdviceCard';
import { QuickActions } from '../components/dashboard/QuickActions';
import { CardSkeleton } from '../components/common/LoadingState';
import { ErrorState } from '../components/common/ErrorState';

export function DashboardPage() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getDashboard()
      .then((data) => {
        if (!cancelled) setDashboard(data);
      })
      .catch((err) => {
        if (!cancelled) setError(extractErrorMessage(err, 'Could not load your dashboard.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 700 }} gutterBottom>
        Welcome back{user ? `, ${user.name}` : ''}
      </Typography>

      {loading && (
        <Grid container spacing={3} sx={{ mt: 2 }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <Grid key={i} size={{ xs: 12, md: 6 }}>
              <CardSkeleton />
            </Grid>
          ))}
        </Grid>
      )}

      {!loading && error && <ErrorState title="Dashboard unavailable" message={error} />}

      {!loading && dashboard && (
        <Stack spacing={3} sx={{ mt: 1 }}>
          <PortfolioSummaryCards summary={dashboard.portfolio} />

          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 8 }}>
              <Stack spacing={3}>
                <DashboardPanel title="Market indices" section={dashboard.indices}>
                  {(indices) => <IndicesGrid indices={indices} />}
                </DashboardPanel>

                <DashboardPanel title="Long-term recommendations" section={dashboard.recommendations}>
                  {(recommendations) => <RecommendationsTable recommendations={recommendations} />}
                </DashboardPanel>

                <DashboardPanel title="Your portfolio, analyzed" section={dashboard.advice}>
                  {(advice) => <AdviceCard advice={advice} />}
                </DashboardPanel>
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Stack spacing={3}>
                <QuickActions />
                <DashboardPanel title="Market news" section={dashboard.news}>
                  {(news) => <NewsFeed news={news} />}
                </DashboardPanel>
              </Stack>
            </Grid>
          </Grid>
        </Stack>
      )}
    </Container>
  );
}
