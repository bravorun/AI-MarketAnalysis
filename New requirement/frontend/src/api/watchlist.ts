import { api } from './client';
import type { WatchlistItem } from './types';

interface Envelope<T> {
  data: T;
}

export async function getMyWatchlist(): Promise<WatchlistItem[]> {
  const res = await api.get<Envelope<WatchlistItem[]>>('/watchlist/me');
  return res.data.data;
}

export async function addToWatchlist(symbol: string): Promise<WatchlistItem> {
  const res = await api.post<Envelope<WatchlistItem>>('/watchlist/add', { symbol });
  return res.data.data;
}

export async function removeFromWatchlist(id: number): Promise<void> {
  await api.delete(`/watchlist/${id}`);
}
