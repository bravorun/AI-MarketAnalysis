import { useState } from 'react';
import {
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import HelpOutlineIcon from '@mui/icons-material/HelpOutlined';
import { Link as RouterLink } from 'react-router-dom';
import type { Holding } from '../../api/types';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export function HoldingsTable({ holdings, onDelete }: { holdings: Holding[]; onDelete: (id: number) => void }) {
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleDelete = async (id: number) => {
    setDeletingId(id);
    try {
      onDelete(id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <Table size="small">
      <TableHead>
        <TableRow>
          <TableCell>Symbol</TableCell>
          <TableCell align="right">Shares</TableCell>
          <TableCell align="right">Avg. price</TableCell>
          <TableCell align="right">Current value</TableCell>
          <TableCell align="right">P&amp;L</TableCell>
          <TableCell align="right"></TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {holdings.map((h) => {
          const isGain = h.pnl >= 0;
          return (
            <TableRow key={h.id} hover>
              <TableCell>
                <RouterLink to={`/stocks/${h.symbol}`} style={{ fontWeight: 600, textDecoration: 'none', color: 'inherit' }}>
                  {h.symbol}
                </RouterLink>
                {h.priceSource === 'UNAVAILABLE' && (
                  <Tooltip title="Live price temporarily unavailable — showing average purchase price.">
                    <HelpOutlineIcon fontSize="inherit" sx={{ ml: 0.5, verticalAlign: 'middle', color: 'text.secondary' }} />
                  </Tooltip>
                )}
              </TableCell>
              <TableCell align="right">{h.shares}</TableCell>
              <TableCell align="right">{currency.format(h.avgPrice)}</TableCell>
              <TableCell align="right">{currency.format(h.currentValue)}</TableCell>
              <TableCell align="right" sx={{ color: isGain ? 'success.main' : 'error.main', fontWeight: 600 }}>
                {isGain ? '+' : ''}{h.pnlPercent.toFixed(2)}%
              </TableCell>
              <TableCell align="right">
                <IconButton size="small" disabled={deletingId === h.id} onClick={() => handleDelete(h.id)} aria-label={`Remove ${h.symbol}`}>
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
