import { Chip, Stack, Typography } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import TrendingFlatIcon from '@mui/icons-material/TrendingFlat';
import type { StockNewsItem } from '../../api/types';
import { STATUS } from '../../theme/chartPalette';
import type { ReactElement } from 'react';

const SENTIMENT_CONFIG: Record<string, { color: string; icon: ReactElement; label: string }> = {
  positive: { color: STATUS.good, icon: <TrendingUpIcon fontSize="small" />, label: 'Positive' },
  negative: { color: STATUS.critical, icon: <TrendingDownIcon fontSize="small" />, label: 'Negative' },
  neutral: { color: STATUS.warning, icon: <TrendingFlatIcon fontSize="small" />, label: 'Neutral' },
};

export function NewsSentimentList({ news }: { news: StockNewsItem[] }) {
  return (
    <Stack spacing={1.5}>
      {news.map((item, i) => {
        const config = SENTIMENT_CONFIG[item.sentiment] ?? SENTIMENT_CONFIG.neutral;
        return (
          <Stack key={i} direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }}>
            <Chip
              size="small"
              icon={config.icon}
              label={config.label}
              sx={{ bgcolor: `${config.color}1a`, color: config.color, fontWeight: 600, flexShrink: 0 }}
            />
            <Typography variant="body2">{item.headline}</Typography>
          </Stack>
        );
      })}
    </Stack>
  );
}
