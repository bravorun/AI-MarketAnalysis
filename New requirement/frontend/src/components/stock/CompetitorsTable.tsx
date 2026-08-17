import { Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import type { CompetitorInfo } from '../../api/types';

export function CompetitorsTable({ competitors }: { competitors: CompetitorInfo[] }) {
  return (
    <Table size="small">
      <TableHead>
        <TableRow>
          <TableCell>Symbol</TableCell>
          <TableCell>Name</TableCell>
          <TableCell align="right">P/E ratio</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {competitors.map((c) => (
          <TableRow key={c.symbol} hover>
            <TableCell sx={{ fontWeight: 600 }}>
              <RouterLink to={`/stocks/${c.symbol}`} style={{ color: 'inherit', textDecoration: 'none' }}>{c.symbol}</RouterLink>
            </TableCell>
            <TableCell>{c.name}</TableCell>
            <TableCell align="right">{c.peRatio.toFixed(1)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
