import { api, setAccessToken } from './client';
import type { AuthResponse, User } from './types';

interface Envelope<T> {
  data: T;
}

export async function signup(email: string, password: string, name: string): Promise<User> {
  const res = await api.post<Envelope<AuthResponse>>('/auth/signup', { email, password, name });
  setAccessToken(res.data.data.accessToken);
  return res.data.data.user;
}

export async function login(email: string, password: string): Promise<User> {
  const res = await api.post<Envelope<AuthResponse>>('/auth/login', { email, password });
  setAccessToken(res.data.data.accessToken);
  return res.data.data.user;
}

export async function refresh(): Promise<User> {
  const res = await api.post<Envelope<AuthResponse>>('/auth/refresh');
  setAccessToken(res.data.data.accessToken);
  return res.data.data.user;
}

export async function logout(): Promise<void> {
  try {
    await api.post('/auth/logout');
  } finally {
    setAccessToken(null);
  }
}
