import { Box, Container, Typography } from '@mui/material';

/** Persistent, site-wide disclosure — required on every page (REQUIREMENTS.md §6.9). */
export function DisclaimerBanner() {
  return (
    <Box sx={{ bgcolor: 'grey.100', borderBottom: '1px solid', borderColor: 'divider', py: 0.5 }}>
      <Container maxWidth="lg">
        <Typography variant="caption" color="text.secondary" align="center" sx={{ display: 'block' }}>
          Informational &amp; educational only — EquityHut is not a SEBI-registered investment adviser.
        </Typography>
      </Container>
    </Box>
  );
}
