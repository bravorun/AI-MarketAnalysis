import type { ReactNode } from 'react';
import { Card, Stack, Typography } from '@mui/material';
import type { DashboardSection } from '../../api/types';
import { DataSourceBadge } from '../common/DataSourceBadge';
import { ErrorState } from '../common/ErrorState';

const REASON_MESSAGES: Record<string, string> = {
  AI_THROTTLED: 'Our AI provider is temporarily rate-limited. This section will refresh shortly.',
  AI_INVALID_RESPONSE: 'We received an unexpected response while generating this content.',
  AI_PROVIDER_ERROR: 'The AI provider is temporarily unavailable.',
};

export function DashboardPanel<T>({
  title,
  section,
  children,
}: {
  title: string;
  section: DashboardSection<T>;
  children: (data: T) => ReactNode;
}) {
  return (
    <Card variant="outlined" sx={{ p: 2.5, height: '100%' }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>{title}</Typography>
        {section.status === 'ok' && <DataSourceBadge source="ai" />}
      </Stack>
      {section.status === 'ok' && section.data !== null
        ? children(section.data)
        : (
          <ErrorState
            message={REASON_MESSAGES[section.reason ?? ''] ?? 'This section is temporarily unavailable.'}
          />
        )}
    </Card>
  );
}
