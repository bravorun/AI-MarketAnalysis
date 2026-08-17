import { Button, Card, Stack, Typography } from '@mui/material';
import CalculateIcon from '@mui/icons-material/Calculate';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import { Link as RouterLink } from 'react-router-dom';
import { StockSearch } from '../StockSearch';

export function QuickActions() {
  return (
    <Card variant="outlined" sx={{ p: 2.5 }}>
      <Typography variant="h6" sx={{ fontWeight: 700 }} gutterBottom>Quick actions</Typography>
      <Stack spacing={1.5}>
        <StockSearch />
        <Button component={RouterLink} to="/portfolio" variant="outlined" startIcon={<AccountBalanceWalletIcon />}>
          Manage portfolio
        </Button>
        <Button component={RouterLink} to="/calculators" variant="outlined" startIcon={<CalculateIcon />}>
          Calculators
        </Button>
      </Stack>
    </Card>
  );
}
