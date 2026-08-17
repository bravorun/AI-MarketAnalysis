import { useState } from 'react';
import type { FormEvent } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField } from '@mui/material';
import { extractErrorMessage } from '../../api/client';

export function AddHoldingDialog({
  open,
  onClose,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (symbol: string, shares: number, avgPrice: number) => Promise<void>;
}) {
  const [symbol, setSymbol] = useState('');
  const [shares, setShares] = useState('');
  const [avgPrice, setAvgPrice] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const reset = () => {
    setSymbol('');
    setShares('');
    setAvgPrice('');
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onAdd(symbol.trim().toUpperCase(), Number(shares), Number(avgPrice));
      reset();
      onClose();
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not add this holding.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={() => {
        reset();
        onClose();
      }}
      fullWidth
      maxWidth="xs"
    >
      <DialogTitle>Add a holding</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField
              label="Stock symbol"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              required
              autoFocus
              helperText="e.g. TCS, INFY, HDFCBANK"
            />
            <TextField label="Shares" type="number" value={shares} onChange={(e) => setShares(e.target.value)} required slotProps={{ htmlInput: { min: 1, step: 1 } }} />
            <TextField
              label="Average purchase price (₹)"
              type="number"
              value={avgPrice}
              onChange={(e) => setAvgPrice(e.target.value)}
              required
              slotProps={{ htmlInput: { min: 0.01, step: 0.01 } }}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={submitting}>
            {submitting ? 'Adding…' : 'Add holding'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
