import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

// Simple In-Memory Cache
const cache: Record<string, { data: any; expiry: number }> = {};
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes cache for financial data

function getCachedData<T>(key: string): T | null {
  const cached = cache[key];
  if (cached && cached.expiry > Date.now()) {
    return cached.data as T;
  }
  return null;
}

function setCachedData(key: string, data: any, ttl: number = CACHE_TTL) {
  cache[key] = { data, expiry: Date.now() + ttl };
}

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function callWithRetry<T>(fn: () => Promise<T>, retries = 3, delay = 2000): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    const isThrottled = error?.message?.includes("429") || error?.message?.includes("throttled") || error?.message?.includes("AdaptiveThrottler");
    if (isThrottled && retries > 0) {
      console.warn(`Request throttled. Retrying in ${delay}ms... (${retries} retries left)`);
      await sleep(delay);
      return callWithRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
}

export interface StockRatio {
  label: string;
  value: string;
}

export interface CompetitorComparison {
  name: string;
  pe: string;
  roe: string;
  marketCap: string;
}

export interface FinancialStatement {
  year: string;
  revenue: string;
  netProfit: string;
  totalAssets: string;
  cashFlow: string;
}

export interface ShareholdingPattern {
  promoter: number;
  fii: number;
  dii: number;
  public: number;
}

export interface NewsItem {
  title: string;
  date: string;
  sentiment: "Positive" | "Neutral" | "Negative";
}

export interface KeyMetrics {
  peRatio: string;
  marketCap: string;
  highLow: string;
  debtToEquity: string;
  roe: string;
  pbRatio: string;
  dividendYield: string;
  bookValue: string;
  faceValue: string;
  operatingMargin: string;
}

export interface EquityHutScore {
  finalScore: number;
  breakdown: {
    growth: number;
    profitability: number;
    financialHealth: number;
    valuation: number;
    consistency: number;
  };
  explanation: string;
  label: string;
  color: "green" | "yellow" | "orange" | "red";
}

export interface StockAnalysis {
  summary: string;
  businessBrief: string;
  sector: string;
  pros: string[];
  cons: string[];
  longTermOutlook: string;
  riskLevel: "Low" | "Medium" | "High";
  valuation: string;
  keyMetrics: KeyMetrics;
  ratios: StockRatio[];
  competitors: CompetitorComparison[];
  financials: FinancialStatement[];
  shareholding: ShareholdingPattern;
  news: NewsItem[];
  equityHutScore: EquityHutScore;
}

export async function analyzeStock(symbol: string, companyName: string): Promise<StockAnalysis> {
  const cacheKey = `analyze_${symbol}`;
  const cached = getCachedData<StockAnalysis>(cacheKey);
  if (cached) return cached;

  const prompt = `Analyze the stock ${symbol} (${companyName}) for long-term investment (5-10 years). 
  Today's date is ${new Date().toLocaleDateString('en-IN')}.
  Use Google Search to find the MOST RECENT and ACCURATE financial data, current share price, and latest news for today.
  
  Calculate the "EquityHut Score" (Scale 0-10) using this EXACT WEIGHTED formula:
  1. Growth (25% weight): Based on Sales CAGR and Profit CAGR (15%+ = 10, 10-15% = 8, 5-10% = 6, 0-5% = 4, Neg = 2).
  2. Profitability (25% weight): Based on ROE and ROCE (20%+ = 10, 15-20% = 8, 10-15% = 6, 5-10% = 4, <5% = 2).
  3. Financial Health (20% weight): Based on Debt to Equity (<0.5 = 10, 0.5-1 = 8, 1-2 = 5, >2 = 2) and Interest Coverage (>5 = 10, 3-5 = 7, 1-3 = 4, <1 = 1).
  4. Valuation (15% weight): PE vs Industry PE (Cheaper = 10, Slightly Higher = 7, Much higher = 4, Extremely high = 2).
  5. Consistency (15% weight): Profit stability over 5 years (Consistent = 10, Minor fluctuations = 7, Volatile = 4, Loss years = 2).

  Final Score = (Growth * 0.25) + (Profitability * 0.25) + (Financial Health * 0.20) + (Valuation * 0.15) + (Consistency * 0.15).

  Labels & Colors:
  8-10: Strong Long-Term (Color: green)
  6-8: Good but Watch Valuation (Color: yellow)
  4-6: Average / Risky (Color: orange)
  <4: Weak Fundamentals (Color: red)

  Provide a detailed analysis including:
  1. Executive Summary
  2. Business Brief
  3. Sector/Industry
  4. Pros and Cons
  5. Long-Term Outlook and Risk Level
  6. Key Metrics: PE Ratio, Market Capital, High/Low (52 week), Debt to Equity, ROE, PB Ratio, Dividend Yield, Book Value, Face Value, Operating Margin.
  7. Top Financial Ratios
  8. Competitor Ratio Comparison
  9. Simplified Financial Statements (Last 3 years)
  10. Shareholding Pattern
  11. Latest News Updates
  12. EquityHut Score: finalScore, breakdown (growth, profitability, financialHealth, valuation, consistency), explanation, label, color.
  
  Return the data in a structured JSON format.`;

  const response = await callWithRetry(() => ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          businessBrief: { type: Type.STRING },
          sector: { type: Type.STRING },
          pros: { type: Type.ARRAY, items: { type: Type.STRING } },
          cons: { type: Type.ARRAY, items: { type: Type.STRING } },
          longTermOutlook: { type: Type.STRING },
          riskLevel: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
          valuation: { type: Type.STRING },
          keyMetrics: {
            type: Type.OBJECT,
            properties: {
              peRatio: { type: Type.STRING },
              marketCap: { type: Type.STRING },
              highLow: { type: Type.STRING },
              debtToEquity: { type: Type.STRING },
              roe: { type: Type.STRING },
              pbRatio: { type: Type.STRING },
              dividendYield: { type: Type.STRING },
              bookValue: { type: Type.STRING },
              faceValue: { type: Type.STRING },
              operatingMargin: { type: Type.STRING },
            },
            required: [
              "peRatio", "marketCap", "highLow", "debtToEquity", "roe", 
              "pbRatio", "dividendYield", "bookValue", "faceValue", "operatingMargin"
            ],
          },
          ratios: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING },
                value: { type: Type.STRING },
              },
              required: ["label", "value"],
            },
          },
          competitors: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                pe: { type: Type.STRING },
                roe: { type: Type.STRING },
                marketCap: { type: Type.STRING },
              },
              required: ["name", "pe", "roe", "marketCap"],
            },
          },
          financials: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                year: { type: Type.STRING },
                revenue: { type: Type.STRING },
                netProfit: { type: Type.STRING },
                totalAssets: { type: Type.STRING },
                cashFlow: { type: Type.STRING },
              },
              required: ["year", "revenue", "netProfit", "totalAssets", "cashFlow"],
            },
          },
          shareholding: {
            type: Type.OBJECT,
            properties: {
              promoter: { type: Type.NUMBER },
              fii: { type: Type.NUMBER },
              dii: { type: Type.NUMBER },
              public: { type: Type.NUMBER },
            },
            required: ["promoter", "fii", "dii", "public"],
          },
          news: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                date: { type: Type.STRING },
                sentiment: { type: Type.STRING, enum: ["Positive", "Neutral", "Negative"] },
              },
              required: ["title", "date", "sentiment"],
            },
          },
          equityHutScore: {
            type: Type.OBJECT,
            properties: {
              finalScore: { type: Type.NUMBER },
              breakdown: {
                type: Type.OBJECT,
                properties: {
                  growth: { type: Type.NUMBER },
                  profitability: { type: Type.NUMBER },
                  financialHealth: { type: Type.NUMBER },
                  valuation: { type: Type.NUMBER },
                  consistency: { type: Type.NUMBER },
                },
                required: ["growth", "profitability", "financialHealth", "valuation", "consistency"],
              },
              explanation: { type: Type.STRING },
              label: { type: Type.STRING },
              color: { type: Type.STRING, enum: ["green", "yellow", "orange", "red"] },
            },
            required: ["finalScore", "breakdown", "explanation", "label", "color"],
          },
        },
        required: [
          "summary", "businessBrief", "sector", "pros", "cons", "longTermOutlook", "riskLevel", "valuation", 
          "keyMetrics", "ratios", "competitors", "financials", "shareholding", "news", "equityHutScore"
        ],
      },
    },
  }));

  try {
    const data = JSON.parse(response.text || "{}");
    setCachedData(cacheKey, data);
    return data;
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    throw new Error("Failed to analyze stock");
  }
}

export interface MarketIndex {
  name: string;
  price: string;
  change: string;
  isPositive: boolean;
}

export async function getMarketIndices(): Promise<MarketIndex[]> {
  const cacheKey = "market_indices";
  const cached = getCachedData<MarketIndex[]>(cacheKey);
  if (cached) return cached;

  const currentDate = new Date().toLocaleDateString('en-IN', { 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  });
  
  const prompt = `Today's date is ${currentDate}. Provide the current (or latest available) Last Traded Price (LTP) and 24h percentage change for the following indices in India:
  1. Nifty 50
  2. Nifty Bank
  3. Nifty Auto
  4. Nifty IT
  5. Nifty Pharma
  6. Nifty Infra
  7. Gold Price (24K, per 10g) in INR
  8. Silver Price (per kg) in INR
  
  Use Google Search to find the MOST RECENT and ACCURATE prices for today.
  Return the data in a structured JSON format as an array of objects with properties: name, price, change (e.g. "+1.2%"), isPositive (boolean).`;

  const response = await callWithRetry(() => ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            price: { type: Type.STRING },
            change: { type: Type.STRING },
            isPositive: { type: Type.BOOLEAN },
          },
          required: ["name", "price", "change", "isPositive"],
        },
      },
    },
  }));

  try {
    const data = JSON.parse(response.text || "[]");
    setCachedData(cacheKey, data, 10 * 60 * 1000); // 10 minutes cache for indices
    return data;
  } catch (e) {
    console.error("Failed to parse market indices", e);
    return [];
  }
}

export interface MarketNews {
  title: string;
  source: string;
  time: string;
  url: string;
}

export async function getMarketNews(): Promise<MarketNews[]> {
  const cacheKey = "market_news";
  const cached = getCachedData<MarketNews[]>(cacheKey);
  if (cached) return cached;

  const currentDate = new Date().toLocaleDateString('en-IN', { 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  });
  
  const prompt = `Today's date is ${currentDate}. Provide the top 5 most important and recent news updates related to the Indian share market and business. 
  Focus on major market moves, corporate announcements, or economic data.
  Return the data in a structured JSON format as an array of objects with properties: title, source, time (e.g. "2 hours ago"), url (a valid news link).`;

  const response = await callWithRetry(() => ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            source: { type: Type.STRING },
            time: { type: Type.STRING },
            url: { type: Type.STRING },
          },
          required: ["title", "source", "time", "url"],
        },
      },
    },
  }));

  try {
    const data = JSON.parse(response.text || "[]");
    setCachedData(cacheKey, data, 15 * 60 * 1000); // 15 minutes cache for news
    return data;
  } catch (e) {
    console.error("Failed to parse market news", e);
    return [];
  }
}

export async function getInvestmentAdvice(portfolio: any[]): Promise<string> {
  const portfolioStr = portfolio.map(p => `${p.symbol}: ${p.shares} shares @ ${p.avg_price}`).join(", ");
  const cacheKey = `advice_${portfolioStr}`;
  const cached = getCachedData<string>(cacheKey);
  if (cached) return cached;

  const prompt = `Given this portfolio: ${portfolioStr}, provide a brief long-term strategic advice. 
  Focus on diversification, rebalancing, and wealth creation. Keep it professional and encouraging.`;

  const response = await callWithRetry(() => ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  }));

  const advice = response.text || "Keep investing for the long term.";
  setCachedData(cacheKey, advice, 24 * 60 * 60 * 1000); // 24 hours cache for advice
  return advice;
}

export async function getLiveRecommendations(): Promise<any[]> {
  const cacheKey = "live_recommendations";
  const cached = getCachedData<any[]>(cacheKey);
  if (cached) return cached;

  const currentDate = new Date().toLocaleDateString('en-IN', { 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  });
  
  const prompt = `Today's date is ${currentDate}. Provide 5 top long-term stock recommendations for the Indian market.
  For each stock, provide:
  - symbol (e.g. RELIANCE)
  - name (e.g. Reliance Industries)
  - current price (LTP)
  - 24h percentage change
  - rating (Strong Buy, Buy, or Hold)
  - horizon (e.g. "5+ Years")
  
  Use Google Search to find the MOST RECENT and ACCURATE prices for today.
  Return the data in a structured JSON format as an array of objects.`;

  const response = await callWithRetry(() => ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            symbol: { type: Type.STRING },
            name: { type: Type.STRING },
            price: { type: Type.NUMBER },
            change: { type: Type.NUMBER },
            rating: { type: Type.STRING },
            horizon: { type: Type.STRING },
          },
          required: ["symbol", "name", "price", "change", "rating", "horizon"],
        },
      },
    },
  }));

  try {
    const data = JSON.parse(response.text || "[]");
    setCachedData(cacheKey, data, 60 * 60 * 1000); // 1 hour cache for recommendations
    return data;
  } catch (e) {
    console.error("Failed to parse live recommendations", e);
    return [];
  }
}

export async function getLivePrices(symbols: string[]): Promise<Record<string, number>> {
  if (symbols.length === 0) return {};
  
  const sortedSymbols = [...symbols].sort().join(",");
  const cacheKey = `prices_${sortedSymbols}`;
  const cached = getCachedData<Record<string, number>>(cacheKey);
  if (cached) return cached;

  const currentDate = new Date().toLocaleDateString('en-IN', { 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  });
  
  const prompt = `Today's date is ${currentDate}. Provide the current (or latest available) Last Traded Price (LTP) for the following stock symbols in India:
  ${symbols.join(", ")}
  
  Use Google Search to find the MOST RECENT and ACCURATE prices for today.
  Return the data in a structured JSON format as an object where keys are symbols and values are numbers (prices).`;

  const response = await callWithRetry(() => ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        additionalProperties: { type: Type.NUMBER },
      },
    },
  }));

  try {
    const data = JSON.parse(response.text || "{}");
    setCachedData(cacheKey, data, 5 * 60 * 1000); // 5 minutes cache for live prices
    return data;
  } catch (e) {
    console.error("Failed to parse live prices", e);
    return {};
  }
}
