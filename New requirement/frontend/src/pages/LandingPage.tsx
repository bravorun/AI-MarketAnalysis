import { Box, Button, Card, Chip, Container, Grid, Stack, Typography } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PsychologyIcon from '@mui/icons-material/Psychology';
import DonutLargeIcon from '@mui/icons-material/DonutLarge';
import { Link as RouterLink } from 'react-router-dom';
import { SipCalculatorCard } from '../components/calculators/SipCalculatorCard';
import { EmiCalculatorCard } from '../components/calculators/EmiCalculatorCard';

const FEATURES = [
  {
    icon: <TrendingUpIcon fontSize="large" color="primary" />,
    title: 'Quality-first investing',
    text: 'Built around long-term, fundamentals-driven equity research rather than short-term speculation.',
  },
  {
    icon: <DonutLargeIcon fontSize="large" color="primary" />,
    title: 'Portfolio tracking',
    text: 'See your holdings, allocation, and returns at a glance, updated with each visit.',
  },
  {
    icon: <PsychologyIcon fontSize="large" color="primary" />,
    title: 'AI-assisted insights',
    text: 'AI-generated summaries and market context to support — never replace — your own research.',
  },
];

const SECTORS = [
  { name: 'Information Technology', tickers: ['TCS', 'INFY', 'WIPRO'] },
  { name: 'Banking & Financial Services', tickers: ['HDFCBANK', 'ICICIBANK', 'SBIN'] },
  { name: 'Consumer & FMCG', tickers: ['HINDUNILVR', 'ITC', 'NESTLEIND'] },
  { name: 'Energy & Industrials', tickers: ['RELIANCE', 'LT', 'NTPC'] },
  { name: 'Automobiles', tickers: ['MARUTI', 'TATAMOTORS'] },
  { name: 'Pharmaceuticals', tickers: ['SUNPHARMA', 'DIVISLAB'] },
];

export function LandingPage() {
  return (
    <Box>
      <Box sx={{ bgcolor: 'primary.dark', color: 'white', py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <Grid container spacing={4} sx={{ alignItems: 'center' }}>
            <Grid size={{ xs: 12, md: 7 }}>
              <Chip label="Informational & educational platform" size="small" sx={{ bgcolor: 'rgba(255,255,255,0.15)', color: 'white', mb: 2 }} />
              <Typography variant="h2" sx={{ fontWeight: 700, fontSize: { xs: '2.2rem', md: '3rem' } }} gutterBottom>
                Invest with purpose, for the long term.
              </Typography>
              <Typography variant="h6" sx={{ opacity: 0.85, fontWeight: 400, mb: 4, maxWidth: 560 }}>
                EquityHut helps you track your portfolio, understand quality businesses, and plan
                your financial future — backed by AI-assisted research.
              </Typography>
              <Stack direction="row" spacing={2}>
                <Button component={RouterLink} to="/signup" variant="contained" color="secondary" size="large">
                  Get started free
                </Button>
                <Button component={RouterLink} to="/login" variant="outlined" size="large" sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.5)' }}>
                  Log in
                </Button>
              </Stack>
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
              <Card sx={{ p: 3 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Demo portfolio snapshot
                </Typography>
                <Stack spacing={1.5} sx={{ mt: 1 }}>
                  {[
                    { symbol: 'TCS', value: '₹38,201', change: '+7.6%' },
                    { symbol: 'HDFCBANK', value: '₹41,250', change: '+4.1%' },
                    { symbol: 'INFY', value: '₹22,650', change: '+5.9%' },
                  ].map((row) => (
                    <Stack key={row.symbol} direction="row" sx={{ justifyContent: 'space-between' }}>
                      <Typography sx={{ fontWeight: 600 }}>{row.symbol}</Typography>
                      <Typography color="text.secondary">{row.value}</Typography>
                      <Typography color="success.main" sx={{ fontWeight: 600 }}>{row.change}</Typography>
                    </Stack>
                  ))}
                </Stack>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Grid container spacing={4}>
          {FEATURES.map((f) => (
            <Grid key={f.title} size={{ xs: 12, md: 4 }}>
              <Stack spacing={1.5}>
                {f.icon}
                <Typography variant="h6" sx={{ fontWeight: 700 }}>{f.title}</Typography>
                <Typography variant="body2" color="text.secondary">{f.text}</Typography>
              </Stack>
            </Grid>
          ))}
        </Grid>
      </Container>

      <Box sx={{ bgcolor: 'background.paper', py: 8, borderTop: 1, borderColor: 'divider' }}>
        <Container maxWidth="lg">
          <Typography variant="h4" sx={{ fontWeight: 700 }} gutterBottom>
            Explore stocks by sector
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            A starting point across the major sectors of the Indian equity market.
          </Typography>
          <Grid container spacing={3}>
            {SECTORS.map((sector) => (
              <Grid key={sector.name} size={{ xs: 12, sm: 6, md: 4 }}>
                <Card variant="outlined" sx={{ p: 2.5, height: '100%' }}>
                  <Typography sx={{ fontWeight: 700 }} gutterBottom>{sector.name}</Typography>
                  <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
                    {sector.tickers.map((t) => (
                      <Chip key={t} label={t} size="small" component={RouterLink} to={`/stocks/${t}`} clickable />
                    ))}
                  </Stack>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }} gutterBottom>
          Plan before you invest
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          Try our calculators — no account required.
        </Typography>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <SipCalculatorCard />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <EmiCalculatorCard />
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
