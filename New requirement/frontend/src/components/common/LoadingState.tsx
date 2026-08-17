import { Box, CircularProgress, Skeleton, Stack } from '@mui/material';

export function LoadingSpinner({ minHeight = 200 }: { minHeight?: number }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight }}>
      <CircularProgress />
    </Box>
  );
}

/** Skeleton loader for card-shaped panels — used while dashboard/portfolio data is in flight. */
export function CardSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <Stack spacing={1.5}>
      <Skeleton variant="text" width="40%" height={28} />
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} variant="rounded" height={i === 0 ? 80 : 20} />
      ))}
    </Stack>
  );
}
