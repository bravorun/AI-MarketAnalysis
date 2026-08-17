import { api } from './client';
import type { StockAnalysis, StockSearchResult } from './types';

interface Envelope<T> {
  data: T;
}

export async function searchStocks(query: string): Promise<StockSearchResult[]> {
  if (!query.trim()) {
    return [];
  }
  const res = await api.get<Envelope<StockSearchResult[]>>('/stocks/search', { params: { q: query } });
  return res.data.data;
}

export async function getStockAnalysis(symbol: string): Promise<StockAnalysis> {
  const res = await api.get<Envelope<StockAnalysis>>(`/stocks/${symbol}`);
  return res.data.data;
}
