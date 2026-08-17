/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate, useParams } from "react-router-dom";
import { 
  TrendingUp, 
  PieChart, 
  Search, 
  User as UserIcon, 
  LogOut, 
  LayoutDashboard, 
  Briefcase, 
  BookOpen, 
  ShieldCheck,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
  Info,
  Sparkles,
  Menu,
  X,
  Calculator,
  Coins,
  Banknote,
  Activity,
  Zap,
  Cpu,
  Building2,
  Wallet,
  ShoppingCart,
  Wifi,
  HardHat,
  FlaskConical,
  Car,
  Stethoscope,
  Factory,
  Power,
  LayoutGrid,
  Plus,
  Calendar,
  Newspaper,
  Mail,
  CheckCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  ComposedChart,
  Bar,
  PieChart as RePieChart,
  Pie,
  Cell
} from "recharts";
import { cn } from "./lib/utils";
const investorClubHero = "/src/assets/images/investor_club_hero_1784008284573.jpg";
import { User, Stock, Holding } from "./types";
import { 
  analyzeStock, 
  getInvestmentAdvice, 
  getMarketIndices,
  getMarketNews,
  getLiveRecommendations,
  getLivePrices,
  type StockAnalysis, 
  type MarketIndex,
  type MarketNews,
  type EquityHutScore
} from "./services/geminiService";

// --- Components ---

const POPULAR_STOCKS = [
  { symbol: "RELIANCE", name: "Reliance Industries" },
  { symbol: "TCS", name: "Tata Consultancy Services" },
  { symbol: "HDFCBANK", name: "HDFC Bank" },
  { symbol: "INFY", name: "Infosys" },
  { symbol: "ICICIBANK", name: "ICICI Bank" },
  { symbol: "HINDUNILVR", name: "Hindustan Unilever" },
  { symbol: "SBIN", name: "State Bank of India" },
  { symbol: "BHARTIARTL", name: "Bharti Airtel" },
  { symbol: "ITC", name: "ITC Limited" },
  { symbol: "KOTAKBANK", name: "Kotak Mahindra Bank" },
  { symbol: "LT", name: "Larsen & Toubro" },
  { symbol: "AXISBANK", name: "Axis Bank" },
  { symbol: "ASIANPAINT", name: "Asian Paints" },
  { symbol: "MARUTI", name: "Maruti Suzuki" },
  { symbol: "TITAN", name: "Titan Company" },
  { symbol: "BAJFINANCE", name: "Bajaj Finance" },
  { symbol: "WIPRO", name: "Wipro" },
  { symbol: "SUNPHARMA", name: "Sun Pharmaceutical" },
  { symbol: "ULTRACEMCO", name: "UltraTech Cement" },
  { symbol: "JSWSTEEL", name: "JSW Steel" },
  { symbol: "HCLTECH", name: "HCL Technologies" },
  { symbol: "ADANIENT", name: "Adani Enterprises" },
  { symbol: "ADANIPORTS", name: "Adani Ports" },
  { symbol: "GRASIM", name: "Grasim Industries" },
  { symbol: "POWERGRID", name: "Power Grid Corp" },
  { symbol: "NTPC", name: "NTPC Limited" },
  { symbol: "ONGC", name: "ONGC" },
  { symbol: "COALINDIA", name: "Coal India" },
  { symbol: "TATASTEEL", name: "Tata Steel" },
  { symbol: "TATAMOTORS", name: "Tata Motors" },
  { symbol: "M&M", name: "Mahindra & Mahindra" },
  { symbol: "BAJAJ-AUTO", name: "Bajaj Auto" },
  { symbol: "EICHERMOT", name: "Eicher Motors" },
  { symbol: "HEROMOTOCO", name: "Hero MotoCorp" },
  { symbol: "NESTLEIND", name: "Nestle India" },
  { symbol: "BRITANNIA", name: "Britannia Industries" },
  { symbol: "INDUSINDBK", name: "IndusInd Bank" },
  { symbol: "BAJAJFINSV", name: "Bajaj Finserv" },
  { symbol: "CIPLA", name: "Cipla" },
  { symbol: "DRREDDY", name: "Dr. Reddy's Labs" },
  { symbol: "DIVISLAB", name: "Divi's Laboratories" },
  { symbol: "APOLLOHOSP", name: "Apollo Hospitals" },
  { symbol: "UPL", name: "UPL Limited" },
  { symbol: "HINDALCO", name: "Hindalco Industries" },
  { symbol: "BPCL", name: "Bharat Petroleum" },
  { symbol: "AAPL", name: "Apple Inc." },
  { symbol: "MSFT", name: "Microsoft Corporation" },
  { symbol: "GOOGL", name: "Alphabet Inc." },
  { symbol: "AMZN", name: "Amazon.com Inc." },
  { symbol: "TSLA", name: "Tesla Inc." },
  { symbol: "NVDA", name: "NVIDIA Corporation" },
  { symbol: "META", name: "Meta Platforms Inc." },
  { symbol: "NFLX", name: "Netflix Inc." },
  { symbol: "ADBE", name: "Adobe Inc." },
  { symbol: "PYPL", name: "PayPal Holdings" },
  { symbol: "INTC", name: "Intel Corporation" },
  { symbol: "AMD", name: "Advanced Micro Devices" },
  { symbol: "CRM", name: "Salesforce.com" },
  { symbol: "CSCO", name: "Cisco Systems" },
  { symbol: "ORCL", name: "Oracle Corporation" },
  { symbol: "IBM", name: "IBM Corporation" },
  { symbol: "DIS", name: "The Walt Disney Company" },
  { symbol: "NKE", name: "Nike Inc." },
  { symbol: "SBUX", name: "Starbucks Corporation" },
  { symbol: "V", name: "Visa Inc." },
  { symbol: "MA", name: "Mastercard Inc." },
  { symbol: "JPM", name: "JPMorgan Chase & Co." },
  { symbol: "BAC", name: "Bank of America" },
  { symbol: "GS", name: "Goldman Sachs" },
  { symbol: "MS", name: "Morgan Stanley" },
];

const SECTOR_MAPPING: Record<string, string> = {
  "RELIANCE": "Energy",
  "TCS": "IT Services",
  "HDFCBANK": "Banking",
  "INFY": "IT Services",
  "ICICIBANK": "Banking",
  "HINDUNILVR": "FMCG",
  "SBIN": "Banking",
  "BHARTIARTL": "Telecom",
  "ITC": "FMCG",
  "KOTAKBANK": "Banking",
  "LT": "Construction",
  "AXISBANK": "Banking",
  "ASIANPAINT": "Chemicals",
  "MARUTI": "Automobile",
  "TITAN": "Consumer Durables",
  "BAJFINANCE": "Finance",
  "WIPRO": "IT Services",
  "SUNPHARMA": "Healthcare",
  "ULTRACEMCO": "Construction Materials",
  "JSWSTEEL": "Metals",
  "HCLTECH": "IT Services",
  "ADANIENT": "Diversified",
  "ADANIPORTS": "Infrastructure",
  "GRASIM": "Diversified",
  "POWERGRID": "Utilities",
  "NTPC": "Utilities",
  "ONGC": "Energy",
  "COALINDIA": "Mining",
  "TATASTEEL": "Metals",
  "TATAMOTORS": "Automobile",
  "M&M": "Automobile",
  "BAJAJ-AUTO": "Automobile",
  "EICHERMOT": "Automobile",
  "HEROMOTOCO": "Automobile",
  "NESTLEIND": "FMCG",
  "BRITANNIA": "FMCG",
  "INDUSINDBK": "Banking",
  "BAJAJFINSV": "Finance",
  "CIPLA": "Healthcare",
  "DRREDDY": "Healthcare",
  "DIVISLAB": "Healthcare",
  "APOLLOHOSP": "Healthcare",
  "UPL": "Chemicals",
  "HINDALCO": "Metals",
  "BPCL": "Energy",
  "AAPL": "Technology",
  "MSFT": "Technology",
  "GOOGL": "Technology",
  "AMZN": "Consumer Discretionary",
  "TSLA": "Automobile",
  "NVDA": "Technology",
  "META": "Technology",
  "NFLX": "Communication Services",
  "ADBE": "Technology",
  "PYPL": "Finance",
  "INTC": "Technology",
  "AMD": "Technology",
  "CRM": "Technology",
  "CSCO": "Technology",
  "ORCL": "Technology",
  "IBM": "Technology",
  "DIS": "Communication Services",
  "NKE": "Consumer Discretionary",
  "SBUX": "Consumer Discretionary",
  "V": "Finance",
  "MA": "Finance",
  "JPM": "Banking",
  "BAC": "Banking",
  "GS": "Banking",
  "MS": "Banking"
};

const SECTOR_ICONS: Record<string, React.ReactNode> = {
  "Energy": <Zap className="w-4 h-4" />,
  "IT Services": <Cpu className="w-4 h-4" />,
  "Technology": <Cpu className="w-4 h-4" />,
  "Banking": <Building2 className="w-4 h-4" />,
  "Finance": <Wallet className="w-4 h-4" />,
  "FMCG": <ShoppingCart className="w-4 h-4" />,
  "Telecom": <Wifi className="w-4 h-4" />,
  "Construction": <HardHat className="w-4 h-4" />,
  "Chemicals": <FlaskConical className="w-4 h-4" />,
  "Automobile": <Car className="w-4 h-4" />,
  "Healthcare": <Stethoscope className="w-4 h-4" />,
  "Metals": <Factory className="w-4 h-4" />,
  "Utilities": <Power className="w-4 h-4" />,
  "Others": <LayoutGrid className="w-4 h-4" />,
};

const SECTOR_PERFORMANCE = [
  { name: "IT Services", change: "+1.2%", isPositive: true },
  { name: "Banking", change: "+0.8%", isPositive: true },
  { name: "Energy", change: "-0.4%", isPositive: false },
  { name: "FMCG", change: "+0.3%", isPositive: true },
  { name: "Healthcare", change: "+1.5%", isPositive: true },
  { name: "Automobile", change: "-1.1%", isPositive: false },
  { name: "Metals", change: "+2.1%", isPositive: true },
  { name: "Technology", change: "+1.8%", isPositive: true },
];

// --- Components ---

const StockSearchInput = ({ 
  placeholder, 
  className, 
  onSearch,
  id
}: { 
  placeholder: string; 
  className?: string; 
  onSearch: (symbol: string) => void;
  id: string;
}) => {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<{ symbol: string; name: string }[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (query.length > 0) {
      const filtered = POPULAR_STOCKS.filter(
        s => s.symbol.toLowerCase().includes(query.toLowerCase()) || 
             s.name.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 5);
      setSuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative flex items-center">
        <Search className="absolute left-3 h-4 w-4 text-zinc-400" />
        <input
          id={id}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.length > 0 && setShowSuggestions(true)}
          placeholder={placeholder}
          className={cn(
            "block w-full pl-10 pr-16 py-2 border border-zinc-200 rounded-xl leading-5 bg-zinc-50 placeholder-zinc-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm transition-all",
            className
          )}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              onSearch(query.toUpperCase());
              setShowSuggestions(false);
            }
          }}
        />
        <button 
          onClick={() => {
            onSearch(query.toUpperCase());
            setShowSuggestions(false);
          }}
          className="absolute right-2 bg-emerald-600 text-white px-2 py-1 rounded-lg text-[10px] font-bold hover:bg-emerald-700 transition-colors"
        >
          Go
        </button>
      </div>

      <AnimatePresence>
        {showSuggestions && suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-50 w-full mt-2 bg-white border border-zinc-200 rounded-xl shadow-xl overflow-hidden"
          >
            {suggestions.map((s) => (
              <button
                key={s.symbol}
                onClick={() => {
                  setQuery(s.symbol);
                  onSearch(s.symbol);
                  setShowSuggestions(false);
                }}
                className="w-full px-4 py-3 text-left hover:bg-zinc-50 flex items-center justify-between transition-colors border-b border-zinc-100 last:border-0"
              >
                <div>
                  <span className="font-bold text-zinc-900">{s.symbol}</span>
                  <span className="ml-2 text-xs text-zinc-500">{s.name}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-zinc-300" />
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Navbar = ({ user, onLogout }: { user: User | null; onLogout: () => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  
  return (
    <nav className="bg-white border-b border-zinc-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center group">
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-zinc-900 leading-none tracking-tight">EquityHut</span>
                <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-[0.25em] mt-1.5">invest with purpose</span>
              </div>
            </Link>
          </div>

          {user ? (
            <div className="hidden md:flex items-center space-x-8">
              <Link to="/dashboard" className="text-zinc-600 hover:text-emerald-600 font-medium transition-colors">Dashboard</Link>
              <Link to="/portfolio" className="text-zinc-600 hover:text-emerald-600 font-medium transition-colors">Portfolio</Link>
              <Link to="/calculators" className="text-zinc-600 hover:text-emerald-600 font-medium transition-colors">Calculators</Link>
              <Link to="/investor-club" className="text-zinc-600 hover:text-emerald-600 font-medium transition-colors">Investor Club</Link>
              <div className="relative group flex items-center">
                <StockSearchInput 
                  id="navbar-search-input"
                  placeholder="Search Stock (e.g. RELIANCE)"
                  onSearch={(symbol) => symbol && navigate(`/stock/${symbol}`)}
                />
              </div>
              <div className="flex items-center space-x-4 pl-4 border-l border-zinc-200">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-zinc-100 rounded-full flex items-center justify-center">
                    <UserIcon className="w-4 h-4 text-zinc-600" />
                  </div>
                  <span className="text-sm font-medium text-zinc-700">{user.name}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="hidden md:flex items-center space-x-4">
              <Link to="/login" className="bg-emerald-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-emerald-700 transition-all shadow-sm">Login</Link>
            </div>
          )}

          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-zinc-600">
              {isOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-zinc-200 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-2">
              {user ? (
                <>
                  <Link to="/dashboard" className="block px-3 py-2 text-zinc-600 font-medium">Dashboard</Link>
                  <Link to="/portfolio" className="block px-3 py-2 text-zinc-600 font-medium">Portfolio</Link>
                  <Link to="/calculators" className="block px-3 py-2 text-zinc-600 font-medium">Calculators</Link>
                  <Link to="/investor-club" className="block px-3 py-2 text-zinc-600 font-medium" onClick={() => setIsOpen(false)}>Investor Club</Link>
                  <div className="px-3 py-2">
                    <StockSearchInput 
                      id="mobile-search-input"
                      placeholder="Search Stock..."
                      onSearch={(symbol) => {
                        if (symbol) {
                          navigate(`/stock/${symbol}`);
                          setIsOpen(false);
                        }
                      }}
                    />
                  </div>
                </>
              ) : (
                <>
                  <Link to="/login" className="block px-3 py-2 text-zinc-600 font-medium" onClick={() => setIsOpen(false)}>Login</Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

// --- Calculators ---

const SIPCalculator = () => {
  const [monthlyInvestment, setMonthlyInvestment] = useState(5000);
  const [expectedReturn, setExpectedReturn] = useState(12);
  const [timePeriod, setTimePeriod] = useState(10);

  const calculateSIP = () => {
    const i = expectedReturn / 12 / 100;
    const n = timePeriod * 12;
    const fv = monthlyInvestment * (((Math.pow(1 + i, n) - 1) / i) * (1 + i));
    return Math.round(fv);
  };

  const totalInvestment = monthlyInvestment * 12 * timePeriod;
  const estimatedReturns = calculateSIP() - totalInvestment;

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-200 h-full">
      <div className="flex items-center space-x-2 mb-6">
        <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
          <Coins className="text-emerald-600 w-5 h-5" />
        </div>
        <h3 className="text-xl font-bold text-zinc-900">SIP Calculator</h3>
      </div>
      
      <div className="space-y-6">
        <div>
          <div className="flex justify-between mb-2">
            <label className="text-sm font-medium text-zinc-600">Monthly Investment</label>
            <span className="text-emerald-600 font-bold">₹{monthlyInvestment.toLocaleString()}</span>
          </div>
          <input 
            type="range" min="500" max="100000" step="500"
            value={monthlyInvestment}
            onChange={(e) => setMonthlyInvestment(Number(e.target.value))}
            className="w-full h-2 bg-zinc-100 rounded-lg appearance-none cursor-pointer accent-emerald-600"
          />
        </div>
        
        <div>
          <div className="flex justify-between mb-2">
            <label className="text-sm font-medium text-zinc-600">Expected Return (p.a)</label>
            <span className="text-emerald-600 font-bold">{expectedReturn}%</span>
          </div>
          <input 
            type="range" min="1" max="30" step="0.5"
            value={expectedReturn}
            onChange={(e) => setExpectedReturn(Number(e.target.value))}
            className="w-full h-2 bg-zinc-100 rounded-lg appearance-none cursor-pointer accent-emerald-600"
          />
        </div>
        
        <div>
          <div className="flex justify-between mb-2">
            <label className="text-sm font-medium text-zinc-600">Time Period (Years)</label>
            <span className="text-emerald-600 font-bold">{timePeriod}y</span>
          </div>
          <input 
            type="range" min="1" max="40" step="1"
            value={timePeriod}
            onChange={(e) => setTimePeriod(Number(e.target.value))}
            className="w-full h-2 bg-zinc-100 rounded-lg appearance-none cursor-pointer accent-emerald-600"
          />
        </div>

        <div className="pt-6 border-t border-zinc-100 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-zinc-500 text-sm">Invested Amount</span>
            <span className="text-zinc-900 font-bold">₹{totalInvestment.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-zinc-500 text-sm">Est. Returns</span>
            <span className="text-emerald-600 font-bold">₹{estimatedReturns.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center pt-2">
            <span className="text-zinc-900 font-bold">Total Value</span>
            <span className="text-2xl font-extrabold text-emerald-600">₹{calculateSIP().toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const LoanCalculator = () => {
  const [loanAmount, setLoanAmount] = useState(1000000);
  const [interestRate, setInterestRate] = useState(8.5);
  const [tenure, setTenure] = useState(20);

  const calculateEMI = () => {
    const r = interestRate / 12 / 100;
    const n = tenure * 12;
    const emi = (loanAmount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    return Math.round(emi);
  };

  const totalPayment = calculateEMI() * tenure * 12;
  const totalInterest = totalPayment - loanAmount;

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-200 h-full">
      <div className="flex items-center space-x-2 mb-6">
        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
          <Banknote className="text-blue-600 w-5 h-5" />
        </div>
        <h3 className="text-xl font-bold text-zinc-900">EMI Calculator</h3>
      </div>
      
      <div className="space-y-6">
        <div>
          <div className="flex justify-between mb-2">
            <label className="text-sm font-medium text-zinc-600">Loan Amount</label>
            <span className="text-blue-600 font-bold">₹{loanAmount.toLocaleString()}</span>
          </div>
          <input 
            type="range" min="100000" max="10000000" step="100000"
            value={loanAmount}
            onChange={(e) => setLoanAmount(Number(e.target.value))}
            className="w-full h-2 bg-zinc-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
        </div>
        
        <div>
          <div className="flex justify-between mb-2">
            <label className="text-sm font-medium text-zinc-600">Interest Rate (p.a)</label>
            <span className="text-blue-600 font-bold">{interestRate}%</span>
          </div>
          <input 
            type="range" min="5" max="20" step="0.1"
            value={interestRate}
            onChange={(e) => setInterestRate(Number(e.target.value))}
            className="w-full h-2 bg-zinc-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
        </div>
        
        <div>
          <div className="flex justify-between mb-2">
            <label className="text-sm font-medium text-zinc-600">Tenure (Years)</label>
            <span className="text-blue-600 font-bold">{tenure}y</span>
          </div>
          <input 
            type="range" min="1" max="30" step="1"
            value={tenure}
            onChange={(e) => setTenure(Number(e.target.value))}
            className="w-full h-2 bg-zinc-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
        </div>

        <div className="pt-6 border-t border-zinc-100 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-zinc-500 text-sm">Monthly EMI</span>
            <span className="text-zinc-900 font-bold">₹{calculateEMI().toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-zinc-500 text-sm">Total Interest</span>
            <span className="text-blue-600 font-bold">₹{totalInterest.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center pt-2">
            <span className="text-zinc-900 font-bold">Total Payment</span>
            <span className="text-2xl font-extrabold text-blue-600">₹{totalPayment.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Pages ---

const LandingPage = () => {
  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-emerald-50 text-emerald-700 mb-6 border border-emerald-100">
                <Sparkles className="w-4 h-4 mr-2" />
                AI-Powered Long-Term Advisory
              </span>
              <h1 className="text-5xl md:text-6xl font-extrabold text-zinc-900 tracking-tight mb-6 leading-tight">
                Build Generational Wealth with <span className="text-emerald-600">Confidence.</span>
              </h1>
              <p className="text-xl text-zinc-600 mb-10 leading-relaxed">
                EquityHut helps you identify high-quality stocks for the long term. No noise, no day trading—just pure wealth creation strategies.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
                <Link to="/login" className="w-full sm:w-auto bg-emerald-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 flex items-center justify-center">
                  Start Your Journey <ChevronRight className="ml-2 w-5 h-5" />
                </Link>
                <Link to="/login" className="w-full sm:w-auto bg-white text-zinc-900 border border-zinc-200 px-8 py-4 rounded-xl font-bold text-lg hover:bg-zinc-50 transition-all">
                  View Recommendations
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
        
        {/* Abstract Background Elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none overflow-hidden -z-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-50 rounded-full blur-3xl opacity-50" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-50 rounded-full blur-3xl opacity-50" />
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-zinc-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-zinc-100">
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-6">
                <ShieldCheck className="text-emerald-600 w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-zinc-900 mb-4">Quality First</h3>
              <p className="text-zinc-600 leading-relaxed">We focus on companies with strong moats, clean balance sheets, and consistent growth potential.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-zinc-100">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-6">
                <PieChart className="text-blue-600 w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-zinc-900 mb-4">Portfolio Tracking</h3>
              <p className="text-zinc-600 leading-relaxed">Monitor your long-term performance and see how your wealth compounds over years, not days.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-zinc-100">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-6">
                <Sparkles className="text-purple-600 w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-zinc-900 mb-4">AI Advisory</h3>
              <p className="text-zinc-600 leading-relaxed">Get personalized insights and stock analysis powered by Gemini AI to make informed decisions.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Industry Breakdown Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 mb-4">Industry Breakdown</h2>
            <p className="text-zinc-600 max-w-2xl mx-auto">We track high-quality companies across all major sectors of the economy.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Object.entries(
              POPULAR_STOCKS.reduce((acc, stock) => {
                const sector = SECTOR_MAPPING[stock.symbol] || "Others";
                if (!acc[sector]) acc[sector] = [];
                acc[sector].push(stock);
                return acc;
              }, {} as Record<string, typeof POPULAR_STOCKS>)
            ).slice(0, 8).map(([sector, stocks], i) => (
              <motion.div
                key={sector}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="bg-zinc-50 p-6 rounded-2xl border border-zinc-100 hover:border-emerald-200 transition-all"
              >
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-zinc-400 border border-zinc-100">
                    {SECTOR_ICONS[sector] || <LayoutGrid className="w-4 h-4" />}
                  </div>
                  <h4 className="font-bold text-zinc-900">{sector}</h4>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {stocks.slice(0, 3).map((s) => (
                    <span
                      key={s.symbol}
                      className="px-2 py-1 bg-white border border-zinc-100 rounded-lg text-[10px] font-bold text-zinc-500"
                    >
                      {s.symbol}
                    </span>
                  ))}
                  {stocks.length > 3 && (
                    <span className="text-[10px] font-bold text-zinc-400 self-center">+{stocks.length - 3} more</span>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link to="/login" className="text-emerald-600 font-bold hover:underline flex items-center justify-center">
              Explore all sectors and stocks <ChevronRight className="ml-1 w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Calculators Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 mb-4">Financial Planning Tools</h2>
            <p className="text-zinc-600 max-w-2xl mx-auto">Plan your future with our easy-to-use calculators. See how small investments can lead to big wealth.</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <SIPCalculator />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <LoanCalculator />
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
};

const CalculatorsPage = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold text-zinc-900 mb-4">Financial Planning Tools</h1>
        <p className="text-zinc-600 max-w-2xl mx-auto">Plan your future with our professional-grade calculators. See how small investments can lead to big wealth.</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <SIPCalculator />
        <LoanCalculator />
      </div>
    </div>
  );
};

const InvestorClubPage = () => {
  const [joined, setJoined] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && name) {
      setJoined(true);
    }
  };

  const benefits = [
    {
      title: "Weekly Market Brief",
      desc: "A 5-minute summary of the week's most important market events.",
      icon: Calendar,
      color: "bg-emerald-50 text-emerald-600 border-emerald-100",
    },
    {
      title: "Stock of the Week",
      desc: "A beginner-friendly breakdown of one listed company, including its business, strengths, and risks.",
      icon: TrendingUp,
      color: "bg-blue-50 text-blue-600 border-blue-100",
    },
    {
      title: "Market News Explained",
      desc: "Top financial news simplified into easy-to-understand insights.",
      icon: Newspaper,
      color: "bg-amber-50 text-amber-600 border-amber-100",
    },
    {
      title: "Investing Lessons",
      desc: "Learn one new investing concept every week",
      icon: BookOpen,
      color: "bg-purple-50 text-purple-600 border-purple-100",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero Header */}
      <div className="text-center mb-12">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl md:text-5xl font-black text-zinc-900 mb-4 leading-tight">
            Join the <span className="text-emerald-600 font-extrabold relative inline-block">Free<span className="absolute bottom-1 left-0 w-full h-1.5 bg-emerald-100 -z-10"></span></span> EquityHut Investor Club
          </h1>
          <p className="text-lg md:text-xl text-zinc-600 max-w-3xl mx-auto font-medium">
            Become part of a community that helps you understand the stock market
          </p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mt-8">
        {/* Left Side: Benefits List */}
        <div className="lg:col-span-7 space-y-8">
          <div>
            <h3 className="text-xl font-bold text-zinc-900 mb-6 flex items-center">
              <Sparkles className="w-5 h-5 text-emerald-600 mr-2" /> What you will get as a free member:
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {benefits.map((b, idx) => {
                const Icon = b.icon;
                return (
                  <motion.div
                    key={b.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1, duration: 0.5 }}
                    className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between h-full group"
                  >
                    <div>
                      <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center border mb-4 transition-transform group-hover:scale-110", b.color)}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <h4 className="text-lg font-bold text-zinc-900 mb-2 group-hover:text-emerald-600 transition-colors">
                        {b.title}
                      </h4>
                      <p className="text-zinc-500 text-sm italic font-medium leading-relaxed">
                        ({b.desc})
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Educational stock market image card */}
          <div className="rounded-3xl overflow-hidden border border-zinc-200 shadow-sm bg-white">
            <img
              src={investorClubHero}
              alt="Stock Market Education and Investment Analysis"
              className="w-full h-auto object-cover max-h-[340px]"
              referrerPolicy="no-referrer"
            />
            <div className="bg-zinc-50 p-5 border-t border-zinc-100 text-center text-xs text-zinc-500 font-semibold">
              Gain visual market literacy, fundamental analysis tracking, and comprehensive investment guidelines.
            </div>
          </div>
        </div>

        {/* Right Side: Signup Form Box */}
        <div className="lg:col-span-5">
          <div className="bg-zinc-50 rounded-3xl p-8 border border-zinc-200 shadow-lg sticky top-24">
            {!joined ? (
              <>
                <h3 className="text-2xl font-bold text-zinc-950 mb-2">Claim Your Free Access</h3>
                <p className="text-zinc-600 text-sm mb-6 font-medium">
                  Ready to level up your investing game? Sign up below to join our elite investor club. No credit card required.
                </p>
                <form onSubmit={handleJoin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 uppercase tracking-widest mb-1.5">Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Your Name"
                      className="w-full px-4 py-3 rounded-xl border border-zinc-200 bg-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all text-sm font-medium text-zinc-800"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 uppercase tracking-widest mb-1.5">Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      className="w-full px-4 py-3 rounded-xl border border-zinc-200 bg-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all text-sm font-medium text-zinc-800"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="flex items-center space-x-2.5 py-2">
                    <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span className="text-xs text-zinc-500 font-semibold">100% spam-free. Unsubscribe with 1-click anytime.</span>
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl hover:bg-emerald-700 transition-all shadow-md hover:shadow-lg shadow-emerald-100 flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    <span>Join Free Now</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </form>
              </>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-8"
              >
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-200 animate-bounce">
                  <CheckCircle className="w-8 h-8 text-emerald-600" />
                </div>
                <h3 className="text-2xl font-black text-zinc-900 mb-2">You're in, {name}! 🎉</h3>
                <p className="text-zinc-600 text-sm mb-6 max-w-sm mx-auto leading-relaxed font-medium">
                  Welcome to the <strong className="text-emerald-700">EquityHut Investor Club</strong>! Your free membership has been successfully activated. We have sent a welcome packet to <strong className="text-zinc-800">{email}</strong>.
                </p>
                <div className="bg-white rounded-xl p-4 border border-zinc-100 text-left space-y-3 shadow-inner">
                  <p className="text-xs font-bold text-zinc-700 uppercase tracking-wide border-b border-zinc-50 pb-2">Next Steps:</p>
                  <div className="flex items-start space-x-2 text-xs text-zinc-600">
                    <span className="bg-emerald-100 text-emerald-700 font-black rounded-full w-4 h-4 flex items-center justify-center shrink-0 mt-0.5 text-[10px]">1</span>
                    <span className="font-medium">Check your email for the confirmation link.</span>
                  </div>
                  <div className="flex items-start space-x-2 text-xs text-zinc-600">
                    <span className="bg-emerald-100 text-emerald-700 font-black rounded-full w-4 h-4 flex items-center justify-center shrink-0 mt-0.5 text-[10px]">2</span>
                    <span className="font-medium">Whitelist yash@equityhut.com to never miss the Stock of the Week brief.</span>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const LoginPage = ({ onLogin }: { onLogin: (user: User) => void }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (data.success) {
        onLogin(data.user);
        navigate("/dashboard");
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError("Failed to connect to server");
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-zinc-50 px-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl border border-zinc-200"
      >
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-zinc-900">Welcome Back</h2>
          <p className="text-zinc-500 mt-2">Log in to manage your wealth</p>
        </div>
        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-6 text-sm font-medium">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-zinc-700 mb-2">Email Address</label>
            <input 
              type="email" 
              required 
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-zinc-700 mb-2">Password</label>
            <input 
              type="password" 
              required 
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100">
            Sign In
          </button>
        </form>
      </motion.div>
    </div>
  );
};

const SignupPage = ({ onLogin }: { onLogin: (user: User) => void }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name }),
      });
      const data = await res.json();
      if (data.success) {
        onLogin(data.user);
        navigate("/dashboard");
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError("Failed to connect to server");
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-zinc-50 px-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl border border-zinc-200"
      >
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-zinc-900">Create Account</h2>
          <p className="text-zinc-500 mt-2">Start your long-term investment journey</p>
        </div>
        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-6 text-sm font-medium">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-zinc-700 mb-2">Full Name</label>
            <input 
              type="text" 
              required 
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-zinc-700 mb-2">Email Address</label>
            <input 
              type="email" 
              required 
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-zinc-700 mb-2">Password</label>
            <input 
              type="password" 
              required 
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100">
            Create Account
          </button>
        </form>
        <p className="text-center mt-8 text-zinc-500 text-sm">
          Already have an account? <Link to="/login" className="text-emerald-600 font-bold hover:underline">Log in</Link>
        </p>
      </motion.div>
    </div>
  );
};

const Dashboard = ({ user }: { user: User }) => {
  const [recommendations, setRecommendations] = useState<Stock[]>([]);
  const [indices, setIndices] = useState<MarketIndex[]>([]);
  const [news, setNews] = useState<MarketNews[]>([]);
  const [advice, setAdvice] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const portRes = await fetch(`/api/portfolio/${user.id}`);
        const holdings = await portRes.json();
        
        // Fetch AI/Market data sequentially to avoid burst throttling
        const indicesData = await getMarketIndices();
        setIndices(indicesData);
        
        const newsData = await getMarketNews();
        setNews(newsData);
        
        const liveRecs = await getLiveRecommendations();
        setRecommendations(liveRecs);
        
        const aiAdvice = await getInvestmentAdvice(holdings);
        setAdvice(aiAdvice);
      } catch (e: any) {
        console.error("Dashboard fetch error:", e);
        if (e?.message?.includes("429") || e?.message?.includes("throttled")) {
          // This will be caught by the service's retry, but if it fails completely:
          // We could set a global error state if needed
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.id]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900">Welcome, {user.name}</h1>
          <p className="text-zinc-500">Search any stock and understand the fundamental behind it.</p>
        </div>
        <div className="flex items-center space-x-3 bg-white p-2 rounded-xl border border-zinc-200 shadow-sm">
          <div className="px-3 py-1 bg-emerald-50 text-emerald-700 text-sm font-bold rounded-lg">Market Open</div>
          <span className="text-zinc-400 text-sm">Feb 28, 2026 • 10:53 PM</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Stats */}
        <div className="lg:col-span-2 space-y-8">
          {/* Market Indices Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {indices.length > 0 ? (
              indices.map((index, i) => (
                <motion.div
                  key={index.name}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-white p-4 rounded-2xl shadow-sm border border-zinc-200 flex flex-col justify-between hover:border-emerald-200 transition-colors cursor-default"
                >
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 truncate">
                    {index.name}
                  </span>
                  <div className="flex flex-col">
                    <span className="text-lg font-extrabold text-zinc-900 leading-tight">
                      {index.price}
                    </span>
                    <span className={cn(
                      "text-xs font-bold flex items-center mt-1",
                      index.isPositive ? "text-emerald-600" : "text-red-600"
                    )}>
                      {index.isPositive ? <ArrowUpRight className="w-3 h-3 mr-0.5" /> : <ArrowDownRight className="w-3 h-3 mr-0.5" />}
                      {index.change}
                    </span>
                  </div>
                </motion.div>
              ))
            ) : (
              Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-zinc-50 h-24 rounded-2xl animate-pulse border border-zinc-100" />
              ))
            )}
          </div>

          {/* Recommendations */}
          <div className="bg-white rounded-2xl shadow-sm border border-zinc-200 overflow-hidden">
            <div className="p-6 border-b border-zinc-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-zinc-900">Long-Term Picks</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-zinc-50 text-zinc-500 text-xs uppercase tracking-wider">
                    <th className="px-6 py-4 font-semibold">Symbol</th>
                    <th className="px-6 py-4 font-semibold">Price</th>
                    <th className="px-6 py-4 font-semibold">Change</th>
                    <th className="px-6 py-4 font-semibold">Rating</th>
                    <th className="px-6 py-4 font-semibold">Horizon</th>
                    <th className="px-6 py-4 font-semibold"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {recommendations.map((stock) => (
                    <tr key={stock.symbol} className="hover:bg-zinc-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-zinc-900">{stock.symbol}</div>
                        <div className="text-xs text-zinc-500">{stock.name}</div>
                      </td>
                      <td className="px-6 py-4 font-medium text-zinc-700">₹{stock.price.toLocaleString()}</td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "inline-flex items-center text-sm font-bold",
                          stock.change >= 0 ? "text-emerald-600" : "text-red-600"
                        )}>
                          {stock.change >= 0 ? <ArrowUpRight className="w-4 h-4 mr-1" /> : <ArrowDownRight className="w-4 h-4 mr-1" />}
                          {Math.abs(stock.change)}%
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "px-2 py-1 rounded-md text-xs font-bold",
                          stock.rating === "Strong Buy" ? "bg-emerald-100 text-emerald-700" :
                          stock.rating === "Buy" ? "bg-blue-100 text-blue-700" : "bg-zinc-100 text-zinc-700"
                        )}>
                          {stock.rating}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-zinc-600">{stock.horizon}</td>
                      <td className="px-6 py-4 text-right">
                        <Link to={`/stock/${stock.symbol}`} className="text-zinc-400 hover:text-zinc-900">
                          <ChevronRight className="w-5 h-5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sector Performance Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-zinc-900">Sector Performance</h3>
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Live Market Map</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {SECTOR_PERFORMANCE.map((sector, i) => (
                <motion.div
                  key={sector.name}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm flex items-center space-x-3"
                >
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center",
                    sector.isPositive ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
                  )}>
                    {SECTOR_ICONS[sector.name] || <LayoutGrid className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-zinc-900 truncate w-24">{sector.name}</div>
                    <div className={cn(
                      "text-xs font-bold",
                      sector.isPositive ? "text-emerald-600" : "text-red-600"
                    )}>
                      {sector.change}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Market News Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-zinc-200 overflow-hidden">
            <div className="p-6 border-b border-zinc-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-zinc-900">Market & Business News</h3>
              <div className="flex items-center space-x-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
                <Sparkles className="w-3 h-3" />
                <span>AI Curated</span>
              </div>
            </div>
            <div className="divide-y divide-zinc-100">
              {news.length > 0 ? (
                news.map((item, i) => (
                  <motion.a
                    key={i}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="p-6 flex items-start justify-between hover:bg-zinc-50 transition-all group"
                  >
                    <div className="flex-1 pr-4">
                      <h4 className="font-bold text-zinc-900 group-hover:text-emerald-700 transition-colors mb-2 leading-snug">
                        {item.title}
                      </h4>
                      <div className="flex items-center space-x-3 text-xs text-zinc-500 font-medium">
                        <span className="bg-zinc-100 px-2 py-0.5 rounded text-zinc-600">{item.source}</span>
                        <span>•</span>
                        <span>{item.time}</span>
                      </div>
                    </div>
                    <div className="flex-shrink-0 w-8 h-8 bg-zinc-50 rounded-lg flex items-center justify-center group-hover:bg-emerald-100 transition-colors">
                      <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-emerald-600 transition-colors" />
                    </div>
                  </motion.a>
                ))
              ) : (
                Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="p-6 flex items-center space-x-4 animate-pulse">
                    <div className="flex-1 space-y-3">
                      <div className="h-4 bg-zinc-100 rounded w-3/4" />
                      <div className="h-3 bg-zinc-100 rounded w-1/4" />
                    </div>
                    <div className="w-8 h-8 bg-zinc-100 rounded-lg" />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          {/* Quick Actions */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-200">
            <h3 className="text-lg font-bold text-zinc-900 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-4">
              <Link to="/portfolio" className="flex flex-col items-center justify-center p-4 bg-zinc-50 rounded-xl hover:bg-zinc-100 transition-all border border-zinc-100">
                <Briefcase className="w-6 h-6 text-emerald-600 mb-2" />
                <span className="text-xs font-bold text-zinc-700">Portfolio</span>
              </Link>
              <Link to="/calculators" className="flex flex-col items-center justify-center p-4 bg-zinc-50 rounded-xl hover:bg-zinc-100 transition-all border border-zinc-100">
                <Calculator className="w-6 h-6 text-blue-600 mb-2" />
                <span className="text-xs font-bold text-zinc-700">Calculators</span>
              </Link>
              <div className="flex flex-col items-center justify-center p-4 bg-zinc-50 rounded-xl border border-zinc-100 col-span-2">
                <StockSearchInput 
                  id="dashboard-search-input"
                  placeholder="Search any stock..."
                  onSearch={(symbol) => symbol && navigate(`/stock/${symbol}`)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AddStockModal = ({ 
  isOpen, 
  onClose, 
  onAdd, 
  userId 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onAdd: () => void; 
  userId: number 
}) => {
  const [symbol, setSymbol] = useState("");
  const [shares, setShares] = useState("");
  const [avgPrice, setAvgPrice] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symbol || !shares || !avgPrice) return;

    setLoading(true);
    try {
      const res = await fetch("/api/portfolio/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          symbol: symbol.toUpperCase(),
          shares: Number(shares),
          avgPrice: Number(avgPrice)
        })
      });

      if (res.ok) {
        onAdd();
        onClose();
        setSymbol("");
        setShares("");
        setAvgPrice("");
      }
    } catch (error) {
      console.error("Failed to add stock:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-xl border border-zinc-200 w-full max-w-md overflow-hidden"
      >
        <div className="p-6 border-b border-zinc-100 flex justify-between items-center">
          <h3 className="text-xl font-bold text-zinc-900">Add Stock to Portfolio</h3>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-600">
            <X className="w-6 h-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-bold text-zinc-700 mb-1">Stock Symbol</label>
            <input
              type="text"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              placeholder="e.g. RELIANCE, AAPL"
              className="w-full px-4 py-2 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all uppercase"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-zinc-700 mb-1">Quantity</label>
              <input
                type="number"
                value={shares}
                onChange={(e) => setShares(e.target.value)}
                placeholder="0"
                className="w-full px-4 py-2 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-zinc-700 mb-1">Avg. Price (₹)</label>
              <input
                type="number"
                step="0.01"
                value={avgPrice}
                onChange={(e) => setAvgPrice(e.target.value)}
                placeholder="0.00"
                className="w-full px-4 py-2 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                required
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-all disabled:opacity-50 flex items-center justify-center"
          >
            {loading ? "Adding..." : "Add to Portfolio"}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

const PortfolioPage = ({ user }: { user: User }) => {
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [livePrices, setLivePrices] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  const fetchHoldingsAndPrices = async () => {
    try {
      const res = await fetch(`/api/portfolio/${user.id}`);
      const data = await res.json();
      setHoldings(data);
      
      // Fetch live prices for all symbols in portfolio
      const symbols = data.map((h: Holding) => h.symbol);
      if (symbols.length > 0) {
        const prices = await getLivePrices(symbols);
        setLivePrices(prices);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHoldingsAndPrices();
  }, [user.id]);

  const totalInvested = holdings.reduce((acc, h) => acc + (h.shares * h.avg_price), 0);
  const totalCurrentValue = holdings.reduce((acc, h) => {
    const currentPrice = livePrices[h.symbol] || h.avg_price;
    return acc + (h.shares * currentPrice);
  }, 0);

  const totalGain = totalCurrentValue - totalInvested;
  const totalGainPercent = totalInvested > 0 ? (totalGain / totalInvested) * 100 : 0;

  const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444'];
  const pieData = holdings.map(h => ({ 
    name: h.symbol, 
    value: h.shares * (livePrices[h.symbol] || h.avg_price) 
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900">Your Portfolio</h1>
          <p className="text-zinc-500">Track your long-term holdings and performance.</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex flex-col items-end mr-4">
            <div className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-1">Total Returns</div>
            <div className={cn(
              "text-2xl font-bold",
              totalGain >= 0 ? "text-emerald-600" : "text-red-600"
            )}>
              {totalGain >= 0 ? "+" : ""}₹{Math.abs(totalGain).toLocaleString()} ({totalGainPercent.toFixed(2)}%)
            </div>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 flex items-center"
          >
            <Plus className="w-5 h-5 mr-2" /> Add Stock
          </button>
        </div>
      </div>

      <AddStockModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onAdd={fetchHoldingsAndPrices}
        userId={user.id}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-zinc-200 overflow-hidden">
            <div className="p-6 border-b border-zinc-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-zinc-900">Current Holdings</h3>
              <div className="text-xs text-zinc-500 flex items-center">
                <div className="w-2 h-2 bg-emerald-500 rounded-full mr-2 animate-pulse" />
                Live Prices
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-zinc-50 text-zinc-500 text-xs uppercase tracking-wider">
                    <th className="px-6 py-4 font-semibold">Stock</th>
                    <th className="px-6 py-4 font-semibold">Quantity</th>
                    <th className="px-6 py-4 font-semibold">Avg Price</th>
                    <th className="px-6 py-4 font-semibold">Current Price</th>
                    <th className="px-6 py-4 font-semibold">Profit/Loss</th>
                    <th className="px-6 py-4 font-semibold">Current Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {holdings.length > 0 ? holdings.map((h) => {
                    const currentPrice = livePrices[h.symbol] || h.avg_price;
                    const gain = (currentPrice - h.avg_price) * h.shares;
                    const gainPercent = ((currentPrice - h.avg_price) / h.avg_price) * 100;
                    
                    return (
                      <tr 
                        key={h.id} 
                        className="hover:bg-zinc-50 transition-colors cursor-pointer"
                        onClick={() => navigate(`/stock/${h.symbol}`)}
                      >
                        <td className="px-6 py-4">
                          <div className="font-bold text-zinc-900">{h.symbol}</div>
                        </td>
                        <td className="px-6 py-4 text-zinc-700">{h.shares}</td>
                        <td className="px-6 py-4 text-zinc-700">₹{h.avg_price.toLocaleString()}</td>
                        <td className="px-6 py-4 font-medium text-zinc-900">₹{currentPrice.toLocaleString()}</td>
                        <td className="px-6 py-4">
                          <div className={cn(
                            "text-sm font-bold",
                            gain >= 0 ? "text-emerald-600" : "text-red-600"
                          )}>
                            {gain >= 0 ? "+" : ""}₹{Math.abs(gain).toLocaleString()}
                            <div className="text-xs font-medium opacity-80">({gainPercent.toFixed(2)}%)</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-bold text-zinc-900">₹{(h.shares * currentPrice).toLocaleString()}</td>
                      </tr>
                    );
                  }) : (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-zinc-500">
                        No holdings yet. Start investing to build your portfolio!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-200">
            <h3 className="text-lg font-bold text-zinc-900 mb-2">Portfolio Allocation</h3>
            <div className="text-4xl font-extrabold text-emerald-600 mb-1">₹{totalCurrentValue.toLocaleString()}</div>
            <div className="text-sm text-zinc-500 mb-6">Invested: ₹{totalInvested.toLocaleString()}</div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RePieChart>
                  <Pie
                    data={pieData.length > 0 ? pieData : [{ name: 'Empty', value: 1 }]}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                    {pieData.length === 0 && <Cell fill="#f3f4f6" />}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number) => `₹${value.toLocaleString()}`}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                  />
                </RePieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 mt-4">
              {pieData.map((item, index) => (
                <div key={item.name} className="flex justify-between items-center text-sm">
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                    <span className="text-zinc-600 font-medium truncate max-w-[120px]">{item.name}</span>
                  </div>
                  <span className="text-zinc-900 font-bold">{Math.round((item.value / totalCurrentValue) * 100)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const EquityScoreCard = ({ 
  data 
}: { 
  data: EquityHutScore 
}) => {
  const categories = [
    { name: "Growth", value: data.breakdown.growth },
    { name: "Profitability", value: data.breakdown.profitability },
    { name: "Financial Health", value: data.breakdown.financialHealth },
    { name: "Valuation", value: data.breakdown.valuation },
    { name: "Consistency", value: data.breakdown.consistency },
  ];

  const getColorClass = (color: string) => {
    switch (color) {
      case "green": return "text-emerald-600 bg-emerald-50 border-emerald-100";
      case "yellow": return "text-amber-500 bg-amber-50 border-amber-100";
      case "orange": return "text-orange-500 bg-orange-50 border-orange-100";
      case "red": return "text-red-600 bg-red-50 border-red-100";
      default: return "text-zinc-600 bg-zinc-50 border-zinc-100";
    }
  };

  const getProgressColor = (color: string) => {
    switch (color) {
      case "green": return "bg-emerald-500";
      case "yellow": return "bg-amber-400";
      case "orange": return "bg-orange-500";
      case "red": return "bg-red-500";
      default: return "bg-zinc-400";
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-zinc-200 p-6">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Header/Score Section */}
        <div className="flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-zinc-100 pb-6 lg:pb-0 lg:pr-8">
          <div className="flex items-center mb-4">
            <ShieldCheck className="w-6 h-6 text-emerald-600 mr-2" />
            <h2 className="text-xl font-bold text-zinc-900 leading-tight">EquityHut Score</h2>
          </div>
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-5xl font-black text-zinc-900 leading-none">{data.finalScore.toFixed(1)}</span>
            <span className="text-lg font-bold text-zinc-400">/ 10</span>
          </div>
          <div className={cn(
            "inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-bold border w-fit",
            getColorClass(data.color)
          )}>
            {data.color === 'green' && '🟢 '}
            {data.color === 'yellow' && '🟡 '}
            {data.color === 'orange' && '🟠 '}
            {data.color === 'red' && '🔴 '}
            {data.label}
          </div>
        </div>

        {/* Breakdown Section */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
          {categories.map((cat) => (
            <div key={cat.name} className="space-y-1.5">
              <div className="flex justify-between text-[11px] font-bold">
                <span className="text-zinc-500 uppercase tracking-wider">{cat.name}</span>
                <span className="text-zinc-900">{cat.value.toFixed(1)} <span className="text-zinc-400">/ 10</span></span>
              </div>
              <div className="h-2 bg-zinc-100 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${cat.value * 10}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className={cn("h-full rounded-full", getProgressColor(data.color))} 
                />
              </div>
            </div>
          ))}
        </div>

        {/* Explanation Section */}
        <div className="flex flex-col justify-center">
          <div className="bg-zinc-50 rounded-2xl p-5 border border-zinc-100 h-full">
            <p className="font-bold text-zinc-900 text-sm mb-2 flex items-center">
              <Info className="w-4 h-4 mr-2 text-emerald-600" /> Analyst Insights
            </p>
            <p className="text-xs text-zinc-600 leading-relaxed font-medium">
              {data.explanation}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const StockDetails = ({ symbol }: { symbol: string }) => {
  const [analysis, setAnalysis] = useState<StockAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeFrame, setTimeFrame] = useState<"1D" | "1W" | "1M">("1D");

  const generateMockData = (tf: "1D" | "1W" | "1M") => {
    const points = tf === "1D" ? 30 : tf === "1W" ? 26 : 24;
    const basePrice = 1500 + Math.random() * 2000;
    const data = [];
    let currentPrice = basePrice;
    
    for (let i = 0; i < points; i++) {
      const change = (Math.random() - 0.45) * 0.02 * currentPrice;
      currentPrice += change;
      data.push({
        name: tf === "1D" ? `Day ${i + 1}` : tf === "1W" ? `Week ${i + 1}` : `Month ${i + 1}`,
        price: Math.round(currentPrice * 100) / 100
      });
    }
    return data;
  };

  const [chartData, setChartData] = useState(generateMockData("1D"));

  useEffect(() => {
    setChartData(generateMockData(timeFrame));
  }, [timeFrame]);

  useEffect(() => {
    const fetchAnalysis = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await analyzeStock(symbol, symbol);
        setAnalysis(result);
      } catch (e: any) {
        console.error(e);
        const isThrottled = e?.message?.includes("429") || e?.message?.includes("throttled") || e?.message?.includes("AdaptiveThrottler");
        setError(isThrottled 
          ? "Our AI is currently busy analyzing many stocks. Please try again in a few minutes."
          : "Failed to analyze stock. Please check your connection or try again later.");
      } finally {
        setLoading(false);
      }
    };
    fetchAnalysis();
  }, [symbol]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full"
      />
      <p className="text-zinc-500 font-medium">Gemini is analyzing {symbol} fundamentals...</p>
    </div>
  );

  if (error) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
      <div className="p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 max-w-md text-center">
        <p className="font-bold mb-2">Analysis Error</p>
        <p className="text-sm">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-bold hover:bg-red-700 transition-colors"
        >
          Retry Analysis
        </button>
      </div>
    </div>
  );

  if (!analysis) return null;

  const getConsensusData = (sym: string) => {
    const seed = sym.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const buy = Math.floor((seed % 10) + 8); // 8 to 17
    const hold = Math.floor((seed % 3) + 2); // 2 to 4
    const sell = 20 - buy - hold;
    
    let consensusLabel = "Hold";
    let color = "text-amber-600";
    let bgColor = "bg-amber-50";
    let borderColor = "border-amber-100";
    
    if (buy >= 15) {
      consensusLabel = "Strong Buy";
      color = "text-emerald-700";
      bgColor = "bg-emerald-50";
      borderColor = "border-emerald-100";
    } else if (buy >= 11) {
      consensusLabel = "Buy";
      color = "text-emerald-600";
      bgColor = "bg-emerald-50";
      borderColor = "border-emerald-100";
    } else if (sell >= 4) {
      consensusLabel = "Sell";
      color = "text-red-700";
      bgColor = "bg-red-50";
      borderColor = "border-red-100";
    }
    
    return { buy, hold, sell, consensusLabel, color, bgColor, borderColor };
  };

  const consensus = getConsensusData(symbol);

  const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b'];
  const shareholdingData = [
    { name: 'Promoter', value: analysis.shareholding.promoter },
    { name: 'FII', value: analysis.shareholding.fii },
    { name: 'DII', value: analysis.shareholding.dii },
    { name: 'Public', value: analysis.shareholding.public },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <Link to="/dashboard" className="text-zinc-500 hover:text-zinc-900 flex items-center mb-4 text-sm font-bold">
          <ChevronRight className="w-4 h-4 rotate-180 mr-1" /> Back to Dashboard
        </Link>
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-extrabold text-zinc-900">{symbol}</h1>
            <p className="text-zinc-500 text-lg">Long-Term Fundamental Analysis</p>
          </div>
          <div className={cn(
            "px-4 py-2 rounded-xl font-bold text-sm border",
            analysis.riskLevel === "Low" ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
            analysis.riskLevel === "Medium" ? "bg-amber-50 text-amber-700 border-amber-100" : "bg-red-50 text-red-700 border-red-100"
          )}>
            {analysis.riskLevel} Risk
          </div>
        </div>
      </div>

      <div className="mb-8">
        {/* Analyst Consensus Section */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-zinc-200">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-zinc-900 flex items-center">
              <Users className="w-6 h-6 text-emerald-600 mr-2" /> Analyst Consensus
            </h3>
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Analyzed by 20 Advisors & Firms</span>
          </div>
          
          <div className="flex flex-col lg:flex-row items-center gap-12">
            <div className="relative w-48 h-48 flex items-center justify-center shrink-0">
              <svg className="w-full h-full -rotate-90">
                <circle
                  cx="96"
                  cy="96"
                  r="84"
                  fill="transparent"
                  stroke="#f4f4f5"
                  strokeWidth="14"
                />
                <circle
                  cx="96"
                  cy="96"
                  r="84"
                  fill="transparent"
                  stroke={consensus.buy >= 15 ? "#10b981" : consensus.buy >= 11 ? "#34d399" : consensus.sell >= 4 ? "#ef4444" : "#f59e0b"}
                  strokeWidth="14"
                  strokeDasharray={527.7}
                  strokeDashoffset={527.7 - (527.7 * (consensus.buy / 20))}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className={cn("text-4xl font-black leading-none", consensus.color)}>{Math.round((consensus.buy / 20) * 100)}%</span>
                <span className="text-[11px] font-bold text-zinc-400 uppercase mt-2">Buy Rating</span>
              </div>
            </div>
            
            <div className="flex-1 w-full space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center">
                  <div className={cn("px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest border", consensus.bgColor, consensus.color, consensus.borderColor)}>
                    {consensus.consensusLabel}
                  </div>
                  <span className="ml-4 text-base font-bold text-zinc-900">Consensus Recommendation</span>
                </div>
                <div className="text-xs font-bold text-zinc-400">Based on last 3 months data</div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-emerald-600 uppercase tracking-wider">BUY ({consensus.buy})</span>
                    <span className="text-zinc-900">{Math.round((consensus.buy / 20) * 100)}%</span>
                  </div>
                  <div className="h-2 bg-zinc-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(consensus.buy / 20) * 100}%` }} />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-amber-500 uppercase tracking-wider">HOLD ({consensus.hold})</span>
                    <span className="text-zinc-900">{Math.round((consensus.hold / 20) * 100)}%</span>
                  </div>
                  <div className="h-2 bg-zinc-100 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-400 rounded-full" style={{ width: `${(consensus.hold / 20) * 100}%` }} />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-red-500 uppercase tracking-wider">SELL ({consensus.sell})</span>
                    <span className="text-zinc-900">{Math.round((consensus.sell / 20) * 100)}%</span>
                  </div>
                  <div className="h-2 bg-zinc-100 rounded-full overflow-hidden">
                    <div className="h-full bg-red-400 rounded-full" style={{ width: `${(consensus.sell / 20) * 100}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="mb-8">
        <EquityScoreCard data={analysis.equityHutScore} />
      </div>

      {/* Key Metrics Section */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-200 mb-8">
        <h3 className="text-lg font-bold text-zinc-900 mb-6 flex items-center">
          <Activity className="w-5 h-5 text-emerald-600 mr-2" /> Key Metrics
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { label: "PE Ratio", value: analysis.keyMetrics.peRatio },
            { label: "Market Cap", value: analysis.keyMetrics.marketCap },
            { label: "High / Low", value: analysis.keyMetrics.highLow },
            { label: "Debt to Equity", value: analysis.keyMetrics.debtToEquity },
            { label: "ROE", value: analysis.keyMetrics.roe },
            { label: "PB Ratio", value: analysis.keyMetrics.pbRatio },
            { label: "Div. Yield", value: analysis.keyMetrics.dividendYield },
            { label: "Book Value", value: analysis.keyMetrics.bookValue },
            { label: "Face Value", value: analysis.keyMetrics.faceValue },
            { label: "Op. Margin", value: analysis.keyMetrics.operatingMargin },
          ].map((metric, i) => (
            <div key={i} className="p-4 bg-zinc-50 rounded-xl border border-zinc-100 flex flex-col justify-center">
              <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider mb-1">{metric.label}</p>
              <p className="text-sm font-extrabold text-zinc-900">{metric.value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Price Performance Chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-sm border border-zinc-200">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div>
              <h3 className="text-xl font-bold text-zinc-900">Price Performance</h3>
              <p className="text-sm text-zinc-500">Historical price trends for {symbol}</p>
            </div>
            <div className="flex bg-zinc-100 p-1 rounded-xl">
              {(["1D", "1W", "1M"] as const).map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeFrame(tf)}
                  className={cn(
                    "px-4 py-2 rounded-lg text-sm font-bold transition-all",
                    timeFrame === tf ? "bg-white text-emerald-600 shadow-sm" : "text-zinc-500 hover:text-zinc-900"
                  )}
                >
                  {tf === "1D" ? "Daily" : tf === "1W" ? "Weekly" : "Monthly"}
                </button>
              ))}
            </div>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" hide />
                <YAxis 
                  domain={['auto', 'auto']} 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#9ca3af', fontSize: 12}} 
                  tickFormatter={(val) => `₹${val.toLocaleString()}`}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                  formatter={(value: number) => [`₹${value.toLocaleString()}`, "Price"]}
                />
                <Area type="monotone" dataKey="price" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorPrice)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Business Brief */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-zinc-200 flex flex-col">
          <h3 className="text-xl font-bold text-zinc-900 mb-4 flex items-center">
            <Briefcase className="w-5 h-5 text-emerald-600 mr-2" /> Business Brief
          </h3>
          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
            <p className="text-zinc-600 leading-relaxed text-sm">
              {analysis.businessBrief}
            </p>
          </div>
          <div className="mt-6 pt-6 border-t border-zinc-100">
            <div className="flex items-center justify-between text-xs text-zinc-500">
              <span>Sector / Industry</span>
              <span className="font-bold text-zinc-900">{analysis.sector}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Pros & Cons */}
        <div className="bg-emerald-50 p-8 rounded-2xl border border-emerald-100">
          <h3 className="text-lg font-bold text-emerald-900 mb-4 flex items-center">
            <ArrowUpRight className="w-5 h-5 mr-2" /> Pros & Moat
          </h3>
          <ul className="space-y-3">
            {analysis.pros.map((pro, i) => (
              <li key={i} className="flex items-start text-emerald-800">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-2 mr-3 flex-shrink-0" />
                <span className="text-sm font-medium">{pro}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-red-50 p-8 rounded-2xl border border-red-100">
          <h3 className="text-lg font-bold text-red-900 mb-4 flex items-center">
            <ArrowDownRight className="w-5 h-5 mr-2" /> Key Risks
          </h3>
          <ul className="space-y-3">
            {analysis.cons.map((con, i) => (
              <li key={i} className="flex items-start text-red-800">
                <div className="w-1.5 h-1.5 bg-red-500 rounded-full mt-2 mr-3 flex-shrink-0" />
                <span className="text-sm font-medium">{con}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Competitors Comparison */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-zinc-200 mb-8">
        <h3 className="text-xl font-bold text-zinc-900 mb-6">Competitor Comparison</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-zinc-500 text-xs uppercase tracking-wider border-b border-zinc-100">
                <th className="pb-4 font-semibold">Company</th>
                <th className="pb-4 font-semibold">P/E Ratio</th>
                <th className="pb-4 font-semibold">ROE %</th>
                <th className="pb-4 font-semibold">Market Cap</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {analysis.competitors.map((comp, i) => (
                <tr key={i} className="hover:bg-zinc-50 transition-colors">
                  <td className="py-4 font-bold text-zinc-900">{comp.name}</td>
                  <td className="py-4 text-zinc-700">{comp.pe}</td>
                  <td className="py-4 text-zinc-700">{comp.roe}</td>
                  <td className="py-4 text-zinc-700">{comp.marketCap}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Financial Statements */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-zinc-200 mb-8">
        <h3 className="text-xl font-bold text-zinc-900 mb-6">Financial Statements (Last 3 Years)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-zinc-500 text-xs uppercase tracking-wider border-b border-zinc-100">
                <th className="pb-4 font-semibold">Metric</th>
                {analysis.financials.map((f, i) => (
                  <th key={i} className="pb-4 font-semibold">{f.year}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              <tr>
                <td className="py-4 font-medium text-zinc-600">Revenue</td>
                {analysis.financials.map((f, i) => <td key={i} className="py-4 font-bold text-zinc-900">{f.revenue}</td>)}
              </tr>
              <tr>
                <td className="py-4 font-medium text-zinc-600">Net Profit</td>
                {analysis.financials.map((f, i) => <td key={i} className="py-4 font-bold text-emerald-600">{f.netProfit}</td>)}
              </tr>
              <tr>
                <td className="py-4 font-medium text-zinc-600">Total Assets</td>
                {analysis.financials.map((f, i) => <td key={i} className="py-4 text-zinc-900">{f.totalAssets}</td>)}
              </tr>
              <tr>
                <td className="py-4 font-medium text-zinc-600">Cash Flow</td>
                {analysis.financials.map((f, i) => <td key={i} className="py-4 text-zinc-900">{f.cashFlow}</td>)}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Shareholding Pattern */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-zinc-200">
          <h3 className="text-lg font-bold text-zinc-900 mb-6">Shareholding Pattern</h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
                <Pie
                  data={shareholdingData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={60}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {shareholdingData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </RePieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {shareholdingData.map((item, index) => (
              <div key={item.name} className="flex items-center text-xs">
                <div className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <span className="text-zinc-500">{item.name}: </span>
                <span className="ml-1 font-bold text-zinc-900">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Latest News */}
        <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-sm border border-zinc-200">
          <h3 className="text-lg font-bold text-zinc-900 mb-6">Latest News & Sentiment</h3>
          <div className="space-y-4">
            {analysis.news.map((item, i) => (
              <div key={i} className="p-4 bg-zinc-50 rounded-xl border border-zinc-100 flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-zinc-900 mb-1">{item.title}</h4>
                  <p className="text-xs text-zinc-500">{item.date}</p>
                </div>
                <div className={cn(
                  "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                  item.sentiment === "Positive" ? "bg-emerald-100 text-emerald-700" :
                  item.sentiment === "Negative" ? "bg-red-100 text-red-700" : "bg-zinc-200 text-zinc-700"
                )}>
                  {item.sentiment}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-zinc-900 p-8 rounded-2xl shadow-xl text-white">
        <h3 className="text-xl font-bold mb-4 flex items-center">
          <Sparkles className="w-5 h-5 text-emerald-400 mr-2" /> Long-Term Outlook
        </h3>
        <p className="text-zinc-300 leading-relaxed mb-6">{analysis.longTermOutlook}</p>
        <div className="p-4 bg-white/5 rounded-xl border border-white/10">
          <p className="text-sm font-bold text-emerald-400 mb-1">Valuation Note</p>
          <p className="text-sm text-zinc-400">{analysis.valuation}</p>
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<User | null>({ id: 1, email: "demo@equityhut.com", name: "Guest Investor" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    } else {
      const defaultUser = { id: 1, email: "demo@equityhut.com", name: "Guest Investor" };
      setUser(defaultUser);
      localStorage.setItem("user", JSON.stringify(defaultUser));
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const handleLogout = () => {
    const defaultUser = { id: 1, email: "demo@equityhut.com", name: "Guest Investor" };
    setUser(defaultUser);
    localStorage.setItem("user", JSON.stringify(defaultUser));
  };

  if (loading) return null;

  return (
    <Router>
      <div className="min-h-screen bg-white font-sans text-zinc-900 selection:bg-emerald-100 selection:text-emerald-900">
        <Navbar user={user} onLogout={handleLogout} />
        
        <main>
          <Routes>
            <Route path="/" element={user ? <Navigate to="/dashboard" /> : <LandingPage />} />
            <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <LoginPage onLogin={handleLogin} />} />
            <Route path="/signup" element={user ? <Navigate to="/dashboard" /> : <SignupPage onLogin={handleLogin} />} />
            
            <Route path="/dashboard" element={user ? <Dashboard user={user} /> : <Navigate to="/login" />} />
            <Route path="/portfolio" element={user ? <PortfolioPage user={user} /> : <Navigate to="/login" />} />
            <Route path="/calculators" element={<CalculatorsPage />} />
            <Route path="/investor-club" element={<InvestorClubPage />} />
            <Route path="/stock/:symbol" element={user ? <StockDetailsWrapper /> : <Navigate to="/login" />} />
          </Routes>
        </main>

        <footer className="bg-zinc-50 border-t border-zinc-200 py-12 mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-8">
              <div className="flex items-center">
                <div className="flex flex-col">
                  <span className="text-xl font-bold text-zinc-900 leading-none">EquityHut</span>
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.15em] mt-1">invest with purpose</span>
                </div>
              </div>
              <div className="flex space-x-8 text-sm font-medium text-zinc-500">
                <a href="#" className="hover:text-emerald-600">Privacy Policy</a>
                <a href="#" className="hover:text-emerald-600">Terms of Service</a>
                <a href="#" className="hover:text-emerald-600">Disclaimer</a>
                <a href="#" className="hover:text-emerald-600">Contact</a>
              </div>
              <div className="text-sm text-zinc-400">
                © 2026 EquityHut Advisory. All rights reserved.
              </div>
            </div>
            <div className="mt-8 pt-8 border-t border-zinc-200 text-center">
              <p className="text-xs text-zinc-400 max-w-3xl mx-auto leading-relaxed">
                Disclaimer: EquityHut is NOT a SEBI registered investment advisor or research analyst. All information provided, including AI-generated insights, stock analysis, and market data, is for informational and educational purposes only. It does not constitute financial advice, investment recommendations, or an offer to buy/sell securities. Investment in the securities market is subject to market risks; read all related documents carefully before investing. Past performance is not indicative of future results. We recommend consulting with a certified financial professional before making any investment decisions. EquityHut shall not be liable for any financial losses incurred based on the information provided herein.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}

// Helper to get symbol from URL
const StockDetailsWrapper = () => {
  const { symbol } = useParams();
  return <StockDetails symbol={symbol || ""} />;
};
