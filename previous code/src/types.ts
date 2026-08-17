export interface User {
  id: number;
  email: string;
  name: string;
}

export interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  rating: string;
  horizon: string;
}

export interface Holding {
  id: number;
  symbol: string;
  shares: number;
  avg_price: number;
}
