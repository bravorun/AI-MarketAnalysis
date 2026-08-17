import { api } from './client';
import type { DashboardResponse } from './types';

interface Envelope<T> {
  data: T;
}

export async function getDashboard(): Promise<DashboardResponse> {
  const res = await api.get<Envelope<DashboardResponse>>('/dashboard');
  return res.data.data;
}
