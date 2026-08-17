import { Typography } from '@mui/material';
import type { PortfolioAdvice } from '../../api/types';

export function AdviceCard({ advice }: { advice: PortfolioAdvice }) {
  return (
    <>
      <Typography variant="body2">{advice.summary}</Typography>
      <Typography variant="caption" color="text.secondary" sx={{ mt: 1.5, display: 'block' }}>
        Generated {new Date(advice.generatedAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })} — educational
        commentary, not personalized investment advice.
      </Typography>
    </>
  );
}
