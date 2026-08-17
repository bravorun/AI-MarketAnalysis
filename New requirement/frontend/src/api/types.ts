export interface ApiError {
  code: string;
  message: string;
}

export interface User {
  id: number;
  email: string;
  name: string;
  demo: boolean;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface Holding {
  id: number;
  symbol: string;
  shares: number;
  avgPrice: number;
  currentPrice: number;
  currentValue: number;
  investedValue: number;
  pnl: number;
  pnlPercent: number;
  priceSource: 'AI_ESTIMATE' | 'UNAVAILABLE';
}

export interface PortfolioSummary {
  totalInvested: number;
  totalCurrent: number;
  pnlPercent: number;
}

export interface WatchlistItem {
  id: number;
  symbol: string;
}

export interface IndexQuote {
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
}

export interface MarketNewsItem {
  headline: string;
  source: string;
  publishedAt: string;
}

export interface RecommendationItem {
  symbol: string;
  price: number;
  rating: string;
  horizon: string;
}

export interface PortfolioAdvice {
  summary: string;
  generatedAt: string;
}

export interface DashboardSection<T> {
  data: T | null;
  status: 'ok' | 'unavailable';
  reason: string | null;
}

export interface DashboardResponse {
  portfolio: PortfolioSummary;
  indices: DashboardSection<IndexQuote[]>;
  news: DashboardSection<MarketNewsItem[]>;
  recommendations: DashboardSection<RecommendationItem[]>;
  advice: DashboardSection<PortfolioAdvice>;
}

export interface StockSearchResult {
  symbol: string;
  name: string;
}

export interface ScoreBreakdown {
  growth: number;
  profitability: number;
  financialHealth: number;
  valuation: number;
  consistency: number;
  composite: number;
}

export interface KeyMetrics {
  peRatio: number;
  pbRatio: number;
  marketCap: number;
  epsTtm: number;
  dividendYieldPercent: number;
  week52High: number;
  week52Low: number;
}

export interface FinancialRatios {
  roe: number;
  roce: number;
  debtToEquity: number;
  currentRatio: number;
  netProfitMarginPercent: number;
  operatingMarginPercent: number;
}

export interface CompetitorInfo {
  symbol: string;
  name: string;
  peRatio: number;
}

export interface FinancialsData {
  years: string[];
  revenue: number[];
  netProfit: number[];
}

export interface ShareholdingData {
  promoterPercent: number;
  institutionalPercent: number;
  publicPercent: number;
}

export interface StockNewsItem {
  headline: string;
  sentiment: 'positive' | 'neutral' | 'negative' | string;
}

export interface StockOutlook {
  stance: string;
  commentary: string;
}

export interface PricePoint {
  label: string;
  price: number;
}

export interface PriceHistory {
  daily: PricePoint[];
  weekly: PricePoint[];
  monthly: PricePoint[];
}

export interface StockAnalysis {
  symbol: string;
  riskLevel: string;
  summary: string;
  businessBrief: string;
  sector: string;
  industry: string;
  pros: string[];
  risks: string[];
  scoreBreakdown: ScoreBreakdown;
  keyMetrics: KeyMetrics;
  ratios: FinancialRatios;
  competitors: CompetitorInfo[];
  financials: FinancialsData;
  shareholding: ShareholdingData;
  news: StockNewsItem[];
  outlook: StockOutlook;
  priceHistory: PriceHistory;
}

export interface SipResult {
  investedAmount: number;
  estimatedGain: number;
  totalCorpus: number;
}

export interface EmiResult {
  monthlyEmi: number;
  totalInterest: number;
  totalPayment: number;
}
