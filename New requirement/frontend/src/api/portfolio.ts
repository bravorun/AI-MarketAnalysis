import { api } from './client';
import type { Holding } from './types';

interface Envelope<T> {
  data: T;
}

export async function getMyHoldings(): Promise<Holding[]> {
  const res = await api.get<Envelope<Holding[]>>('/portfolio/me');
  return res.data.data;
}

export async function addHolding(symbol: string, shares: number, avgPrice: number): Promise<Holding> {
  const res = await api.post<Envelope<Holding>>('/portfolio/add', { symbol, shares, avgPrice });
  return res.data.data;
}

export async function updateHolding(id: number, changes: { shares?: number; avgPrice?: number }): Promise<Holding> {
  const res = await api.patch<Envelope<Holding>>(`/portfolio/${id}`, changes);
  return res.data.data;
}

export async function deleteHolding(id: number): Promise<void> {
  await api.delete(`/portfolio/${id}`);
}
