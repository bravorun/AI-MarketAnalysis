import { Box, LinearProgress, Stack, Typography } from '@mui/material';
import type { ScoreBreakdown } from '../../api/types';
import { SEQUENTIAL_BLUE } from '../../theme/chartPalette';

const LABELS: Array<[keyof ScoreBreakdown, string]> = [
  ['growth', 'Growth'],
  ['profitability', 'Profitability'],
  ['financialHealth', 'Financial health'],
  ['valuation', 'Valuation'],
  ['consistency', 'Consistency'],
];

export function ScoreBreakdownBars({ scores }: { scores: ScoreBreakdown }) {
  return (
    <Stack spacing={1.5}>
      {LABELS.map(([key, label]) => (
        <Box key={key}>
          <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
            <Typography variant="body2">{label}</Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>{scores[key]}</Typography>
          </Stack>
          <LinearProgress
            variant="determinate"
            value={scores[key]}
            sx={{
              height: 8,
              borderRadius: 4,
              bgcolor: 'grey.200',
              '& .MuiLinearProgress-bar': { bgcolor: SEQUENTIAL_BLUE[450], borderRadius: 4 },
            }}
          />
        </Box>
      ))}
      <Box sx={{ pt: 1, borderTop: 1, borderColor: 'divider' }}>
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Composite score</Typography>
          <Typography variant="h5" sx={{ fontWeight: 700 }} color="primary.main">{scores.composite}</Typography>
        </Stack>
      </Box>
    </Stack>
  );
}
