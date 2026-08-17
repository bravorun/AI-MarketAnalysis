import { Grid, Stack, Typography } from '@mui/material';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import type { IndexQuote } from '../../api/types';

const number = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

export function IndicesGrid({ indices }: { indices: IndexQuote[] }) {
  return (
    <Grid container spacing={2}>
      {indices.map((idx) => {
        const isUp = idx.changePercent >= 0;
        return (
          <Grid key={idx.symbol} size={{ xs: 6, sm: 4 }}>
            <Stack>
              <Typography variant="caption" color="text.secondary" noWrap>{idx.name}</Typography>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{number.format(idx.price)}</Typography>
              <Stack direction="row" sx={{ alignItems: 'center', color: isUp ? 'success.main' : 'error.main' }}>
                {isUp ? <ArrowDropUpIcon fontSize="small" /> : <ArrowDropDownIcon fontSize="small" />}
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {isUp ? '+' : ''}{idx.changePercent.toFixed(2)}%
                </Typography>
              </Stack>
            </Stack>
          </Grid>
        );
      })}
    </Grid>
  );
}
