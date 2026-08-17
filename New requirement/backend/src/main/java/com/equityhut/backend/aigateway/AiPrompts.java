package com.equityhut.backend.aigateway;

import com.equityhut.backend.aigateway.dto.PortfolioSnapshot;

import java.util.List;
import java.util.stream.Collectors;

/** Prompt templates for each AI Gateway capability — see REQUIREMENTS.md §6.6 / §6.9. */
public final class AiPrompts {

	public static final String SYSTEM_PROMPT = """
			You are the content-generation engine behind EquityHut, an informational and educational
			equity-research platform for retail investors in India. You are NOT a SEBI-registered
			investment adviser and must never phrase output as personalized, regulated investment advice.
			Frame all analysis as educational/informational commentary on long-term, quality-first investing.
			Always respond with data that matches the requested structure exactly.
			""";

	private AiPrompts() {
	}

	public static String indices() {
		return """
				List current levels and day percentage change for the market indicators an Indian
				long-term retail investor would check daily: NIFTY 50, SENSEX, NIFTY BANK, NIFTY IT,
				Gold (INR/10g), and Brent Crude (USD/barrel). Values should be realistic and internally
				consistent with recent typical ranges for an educational demo — label each with its symbol
				and full name.
				""";
	}

	public static String marketNews() {
		return """
				Produce 5 concise, realistic-style market news headlines relevant to long-term Indian
				equity investors, spanning macro, sector, and company-level developments. Include a
				plausible source name and an ISO-8601 publish timestamp for each.
				""";
	}

	public static String recommendations() {
		return """
				Suggest 5 NSE-listed large or mid-cap Indian stocks suitable for long-term (3-5 year)
				holding. For each, give the symbol, an illustrative current price in INR, a rating
				(Buy, Accumulate, or Hold), and the intended holding horizon.
				""";
	}

	public static String livePrices(List<String> symbols) {
		String symbolList = symbols.stream().collect(Collectors.joining(", "));
		return """
				Provide an illustrative current market price in INR for each of the following NSE-listed
				stock symbols, consistent with their typical recent trading range: %s.
				""".formatted(symbolList);
	}

	public static String analyzeStock(String symbol) {
		return """
				Produce a complete long-term fundamental research profile for the NSE-listed stock
				symbol "%s". Include: a one-paragraph analyst-style summary; an overall risk level
				(Low, Medium, or High); a business brief; sector and industry; 3-5 pros/moat points;
				3-5 key risks; a score breakdown (0-100) for growth, profitability, financial health,
				valuation, consistency, and an overall composite; key valuation metrics (P/E, P/B,
				market cap in INR, trailing EPS, dividend yield percent, 52-week high/low); financial
				ratios (ROE, ROCE, debt-to-equity, current ratio, net profit margin percent, operating
				margin percent); 3 comparable competitor stocks with symbol, name, and P/E; three most
				recent fiscal years of revenue and net profit (in INR crore, most recent year first);
				shareholding split between promoter/institutional/public (percentages summing to ~100);
				3-5 recent news items with sentiment (positive, neutral, or negative); a long-term
				outlook stance (undervalued, fairly-valued, or overvalued) with a short commentary;
				and a price history object with three internally-consistent illustrative closing-price
				series ending at the current price — 20 daily points labeled with short dates (most
				recent last), 12 weekly points labeled with week-ending dates, and 12 monthly points
				labeled with month names — reflecting a plausible recent trend for this stock.
				""".formatted(symbol);
	}

	public static String portfolioAdvice(PortfolioSnapshot snapshot) {
		String holdingsDescription = snapshot.holdings().stream()
				.map(h -> "%s: %d shares at avg price INR %s".formatted(h.symbol(), h.shares(), h.avgPrice()))
				.collect(Collectors.joining("; "));
		return """
				A long-term retail investor holds the following portfolio: %s.
				Write a short (3-5 sentence) strategic, educational summary of this portfolio's
				diversification, concentration risk, and long-term positioning. Do not phrase this as
				personalized regulated financial advice.
				""".formatted(holdingsDescription.isBlank() ? "no current holdings" : holdingsDescription);
	}
}
