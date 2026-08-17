import { api } from './client';

interface Envelope<T> {
  data: T;
}

export async function joinInvestorClub(name: string, email: string): Promise<boolean> {
  const res = await api.post<Envelope<{ received: boolean }>>('/club/signup', { name, email });
  return res.data.data.received;
}
