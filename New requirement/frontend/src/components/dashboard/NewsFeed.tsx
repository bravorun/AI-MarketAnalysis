import { Divider, Stack, Typography } from '@mui/material';
import type { MarketNewsItem } from '../../api/types';

export function NewsFeed({ news }: { news: MarketNewsItem[] }) {
  return (
    <Stack spacing={1.5} divider={<Divider flexItem />}>
      {news.map((item, i) => (
        <Stack key={i} spacing={0.25}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>{item.headline}</Typography>
          <Typography variant="caption" color="text.secondary">
            {item.source} • {new Date(item.publishedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
          </Typography>
        </Stack>
      ))}
    </Stack>
  );
}
