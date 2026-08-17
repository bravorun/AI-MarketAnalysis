import { Box, Container, Divider, Link, Stack, Typography } from '@mui/material';

export function Footer() {
  return (
    <Box component="footer" sx={{ bgcolor: 'primary.dark', color: 'white', mt: 'auto', pt: 5, pb: 3 }}>
      <Container maxWidth="lg">
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} sx={{ justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="h6" gutterBottom>
              EquityHut
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.8, maxWidth: 420 }}>
              Educational, long-term equity research and financial planning tools for retail investors.
            </Typography>
          </Box>
          <Stack direction="row" spacing={4}>
            <Stack spacing={1}>
              <Typography variant="subtitle2" sx={{ opacity: 0.7 }}>Product</Typography>
              <Link href="/calculators" color="inherit" underline="hover" variant="body2">Calculators</Link>
              <Link href="/investor-club" color="inherit" underline="hover" variant="body2">Investor Club</Link>
            </Stack>
            <Stack spacing={1}>
              <Typography variant="subtitle2" sx={{ opacity: 0.7 }}>Company</Typography>
              <Link href="#" color="inherit" underline="hover" variant="body2">About</Link>
              <Link href="#" color="inherit" underline="hover" variant="body2">Contact</Link>
            </Stack>
          </Stack>
        </Stack>
        <Divider sx={{ my: 3, borderColor: 'rgba(255,255,255,0.15)' }} />
        <Typography variant="caption" sx={{ opacity: 0.75, display: 'block' }}>
          EquityHut is an informational and educational platform only. It is not a SEBI-registered
          investment adviser, and nothing on this site constitutes personalized or regulated
          investment advice. Market data, analysis, and recommendations shown here are AI-generated
          or illustrative demo content and should not be relied upon for actual investment decisions.
        </Typography>
        <Typography variant="caption" sx={{ opacity: 0.6, display: 'block', mt: 1 }}>
          © {new Date().getFullYear()} EquityHut. All rights reserved.
        </Typography>
      </Container>
    </Box>
  );
}
