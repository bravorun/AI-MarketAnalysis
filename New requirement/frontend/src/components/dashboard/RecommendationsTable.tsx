import { Button, Chip, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import type { RecommendationItem } from '../../api/types';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

const RATING_COLOR: Record<string, 'success' | 'info' | 'default'> = {
  Buy: 'success',
  Accumulate: 'info',
  Hold: 'default',
};

export function RecommendationsTable({ recommendations }: { recommendations: RecommendationItem[] }) {
  return (
    <Table size="small">
      <TableHead>
        <TableRow>
          <TableCell>Stock</TableCell>
          <TableCell align="right">Price</TableCell>
          <TableCell>Rating</TableCell>
          <TableCell>Horizon</TableCell>
          <TableCell />
        </TableRow>
      </TableHead>
      <TableBody>
        {recommendations.map((rec) => (
          <TableRow key={rec.symbol}>
            <TableCell sx={{ fontWeight: 600 }}>{rec.symbol}</TableCell>
            <TableCell align="right">{currency.format(rec.price)}</TableCell>
            <TableCell>
              <Chip size="small" label={rec.rating} color={RATING_COLOR[rec.rating] ?? 'default'} />
            </TableCell>
            <TableCell>{rec.horizon}</TableCell>
            <TableCell align="right">
              <Button size="small" component={RouterLink} to={`/stocks/${rec.symbol}`}>
                View
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
