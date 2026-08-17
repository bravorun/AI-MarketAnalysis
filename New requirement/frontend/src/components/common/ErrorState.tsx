import { Alert, AlertTitle } from '@mui/material';

/** Friendly, non-technical failure state — never surfaces stack traces or provider error bodies (NFR-SEC / FR-AI-09). */
export function ErrorState({ title = 'Unavailable', message }: { title?: string; message: string }) {
  return (
    <Alert severity="warning" variant="outlined">
      <AlertTitle>{title}</AlertTitle>
      {message}
    </Alert>
  );
}
