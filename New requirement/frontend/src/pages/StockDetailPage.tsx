import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  Chip,
  Container,
  Grid,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import BookmarkAddOutlinedIcon from '@mui/icons-material/BookmarkAddOutlined';
import { getStockAnalysis } from '../api/stock';
import { addToWatchlist } from '../api/watchlist';
import type { StockAnalysis } from '../api/types';
import { extractErrorMessage } from '../api/client';
import { DataSourceBadge } from '../components/common/DataSourceBadge';
import { ErrorState } from '../components/common/ErrorState';
import { CardSkeleton } from '../components/common/LoadingState';
import { ScoreBreakdownBars } from '../components/stock/ScoreBreakdownBars';
import { KeyMetricsGrid } from '../components/stock/KeyMetricsGrid';
import { PriceChart } from '../components/stock/PriceChart';
import { CompetitorsTable } from '../components/stock/CompetitorsTable';
import { FinancialsChart } from '../components/stock/FinancialsChart';
import { ShareholdingChart } from '../components/stock/ShareholdingChart';
import { NewsSentimentList } from '../components/stock/NewsSentimentList';
import { STATUS } from '../theme/chartPalette';

const RISK_COLOR: Record<string, string> = {
  Low: STATUS.good,
  Medium: STATUS.warning,
  High: STATUS.critical,
};

export function StockDetailPage() {
  const { symbol = '' } = useParams<{ symbol: string }>();
  const [analysis, setAnalysis] = useState<StockAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [watchlisted, setWatchlisted] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setAnalysis(null);
    getStockAnalysis(symbol)
      .then((data) => {
        if (!cancelled) setAnalysis(data);
      })
      .catch((err) => {
        if (!cancelled) setError(extractErrorMessage(err, `Research for ${symbol} is temporarily unavailable.`));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [symbol]);

  const handleWatchlist = async () => {
    try {
      await addToWatchlist(symbol);
      setWatchlisted(true);
    } catch {
      // Non-critical action — silently ignore (e.g. already on watchlist).
      setWatchlisted(true);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Stack spacing={3}>
          <CardSkeleton lines={2} />
          <CardSkeleton lines={4} />
          <CardSkeleton lines={4} />
        </Stack>
      </Container>
    );
  }

  if (error || !analysis) {
    return (
      <Container maxWidth="sm" sx={{ py: 8 }}>
        <ErrorState title={`${symbol} unavailable`} message={error ?? 'Unknown error.'} />
      </Container>
    );
  }

  const riskColor = RISK_COLOR[analysis.riskLevel] ?? STATUS.warning;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, mb: 3 }}>
        <Box>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Typography variant="h4" sx={{ fontWeight: 700 }}>{analysis.symbol}</Typography>
            <Chip
              size="small"
              label={`${analysis.riskLevel} risk`}
              sx={{ bgcolor: `${riskColor}1a`, color: riskColor, fontWeight: 600 }}
            />
            <DataSourceBadge source="ai" />
          </Stack>
          <Typography variant="body2" color="text.secondary">{analysis.sector} • {analysis.industry}</Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<BookmarkAddOutlinedIcon />}
          disabled={watchlisted}
          onClick={handleWatchlist}
        >
          {watchlisted ? 'On watchlist' : 'Add to watchlist'}
        </Button>
      </Stack>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Stack spacing={3}>
            <Card variant="outlined" sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }} gutterBottom>Analyst summary</Typography>
              <Typography variant="body1" color="text.secondary">{analysis.summary}</Typography>
            </Card>

            <Card variant="outlined" sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }} gutterBottom>Price performance</Typography>
              <PriceChart history={analysis.priceHistory} />
            </Card>

            <Card variant="outlined" sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }} gutterBottom>Business brief</Typography>
              <Typography variant="body2" color="text.secondary">{analysis.businessBrief}</Typography>
            </Card>

            <Grid container spacing={3}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Card variant="outlined" sx={{ p: 3, height: '100%' }}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }} gutterBottom>Pros &amp; moat</Typography>
                  <List dense disablePadding>
                    {analysis.pros.map((p, i) => (
                      <ListItem key={i} disableGutters>
                        <ListItemIcon sx={{ minWidth: 32, color: STATUS.good }}>
                          <CheckCircleOutlineIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText primary={p} slotProps={{ primary: { variant: 'body2' } }} />
                      </ListItem>
                    ))}
                  </List>
                </Card>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Card variant="outlined" sx={{ p: 3, height: '100%' }}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }} gutterBottom>Key risks</Typography>
                  <List dense disablePadding>
                    {analysis.risks.map((r, i) => (
                      <ListItem key={i} disableGutters>
                        <ListItemIcon sx={{ minWidth: 32, color: STATUS.critical }}>
                          <WarningAmberIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText primary={r} slotProps={{ primary: { variant: 'body2' } }} />
                      </ListItem>
                    ))}
                  </List>
                </Card>
              </Grid>
            </Grid>

            <Card variant="outlined" sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }} gutterBottom>Financials (last 3 fiscal years)</Typography>
              <FinancialsChart financials={analysis.financials} />
            </Card>

            <Card variant="outlined" sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }} gutterBottom>Competitor comparison</Typography>
              <CompetitorsTable competitors={analysis.competitors} />
            </Card>

            <Card variant="outlined" sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }} gutterBottom>Latest news &amp; sentiment</Typography>
              <NewsSentimentList news={analysis.news} />
            </Card>
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Stack spacing={3}>
            <Card variant="outlined" sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }} gutterBottom>EquityHut score</Typography>
              <ScoreBreakdownBars scores={analysis.scoreBreakdown} />
            </Card>

            <Card variant="outlined" sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }} gutterBottom>Key metrics &amp; ratios</Typography>
              <KeyMetricsGrid metrics={analysis.keyMetrics} ratios={analysis.ratios} />
            </Card>

            <Card variant="outlined" sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }} gutterBottom>Shareholding pattern</Typography>
              <ShareholdingChart shareholding={analysis.shareholding} />
            </Card>

            <Card variant="outlined" sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }} gutterBottom>Long-term outlook</Typography>
              <Chip size="small" label={analysis.outlook.stance} sx={{ mb: 1, fontWeight: 600 }} />
              <Typography variant="body2" color="text.secondary">{analysis.outlook.commentary}</Typography>
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </Container>
  );
}
