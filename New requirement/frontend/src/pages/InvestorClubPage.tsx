import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  Container,
  Grid,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import SchoolIcon from '@mui/icons-material/School';
import GroupsIcon from '@mui/icons-material/Groups';
import InsightsIcon from '@mui/icons-material/Insights';
import MailOutlineIcon from '@mui/icons-material/MailOutlined';
import { joinInvestorClub } from '../api/club';
import { extractErrorMessage } from '../api/client';

const BENEFITS = [
  { icon: <SchoolIcon fontSize="large" color="primary" />, title: 'Guided Learning', text: 'Bite-sized lessons on long-term, quality-first investing.' },
  { icon: <InsightsIcon fontSize="large" color="primary" />, title: 'Curated Insights', text: 'A monthly digest of AI-assisted market themes and ideas.' },
  { icon: <GroupsIcon fontSize="large" color="primary" />, title: 'Community', text: 'Connect with other long-term retail investors.' },
  { icon: <MailOutlineIcon fontSize="large" color="primary" />, title: 'Early Access', text: 'First look at new EquityHut tools and features.' },
];

export function InvestorClubPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await joinInvestorClub(name, email);
      setSubmitted(true);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not submit your request.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      <Box sx={{ bgcolor: 'primary.dark', color: 'white', py: 8 }}>
        <Container maxWidth="lg">
          <Grid container spacing={4} sx={{ alignItems: 'center' }}>
            <Grid size={{ xs: 12, md: 7 }}>
              <Typography variant="h3" sx={{ fontWeight: 700 }} gutterBottom>
                Join the Investor Club
              </Typography>
              <Typography variant="h6" sx={{ opacity: 0.85, fontWeight: 400 }}>
                A free educational community for long-term, purposeful investors.
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
              <Paper sx={{ p: 1, borderRadius: 3, overflow: 'hidden', bgcolor: 'rgba(255,255,255,0.08)' }}>
                <Box
                  sx={{
                    height: 220,
                    borderRadius: 2,
                    background: 'linear-gradient(135deg, #2a78d6 0%, #0d366b 100%)',
                    display: 'flex',
                    alignItems: 'flex-end',
                    p: 2,
                  }}
                >
                  <Typography variant="body2" sx={{ color: 'white', opacity: 0.9 }}>
                    "Invest with purpose — think in decades, not days."
                  </Typography>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Grid container spacing={4}>
          {BENEFITS.map((b) => (
            <Grid key={b.title} size={{ xs: 12, sm: 6, md: 3 }}>
              <Stack spacing={1.5} sx={{ alignItems: 'flex-start' }}>
                {b.icon}
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{b.title}</Typography>
                <Typography variant="body2" color="text.secondary">{b.text}</Typography>
              </Stack>
            </Grid>
          ))}
        </Grid>

        <Card variant="outlined" sx={{ mt: 6, p: 4, maxWidth: 480, mx: 'auto' }}>
          {submitted ? (
            <Stack spacing={1} sx={{ alignItems: 'center', textAlign: 'center' }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>You're on the list!</Typography>
              <Typography variant="body2" color="text.secondary">
                Thanks, {name || 'friend'}. We've noted your interest — this is a demo signup and
                doesn't yet send a confirmation email or start an active subscription.
              </Typography>
            </Stack>
          ) : (
            <Box component="form" onSubmit={handleSubmit}>
              <Typography variant="h6" sx={{ fontWeight: 700 }} gutterBottom>
                Sign up for updates
              </Typography>
              <Stack spacing={2} sx={{ mt: 2 }}>
                {error && <Alert severity="error">{error}</Alert>}
                <TextField label="Full name" value={name} onChange={(e) => setName(e.target.value)} required fullWidth />
                <TextField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required fullWidth />
                <Button type="submit" variant="contained" size="large" disabled={submitting}>
                  {submitting ? 'Submitting…' : 'Join the club'}
                </Button>
              </Stack>
            </Box>
          )}
        </Card>
      </Container>
    </Box>
  );
}
