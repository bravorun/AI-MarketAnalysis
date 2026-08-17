package com.equityhut.backend.stock;

import com.equityhut.backend.stock.dto.StockSearchResult;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Curated list backing stock search (REQUIREMENTS.md §6.4) — a fixed reference universe rather
 * than a live instrument master, consistent with "no real market data feeds" being out of scope
 * for the initial release (REQUIREMENTS.md §3).
 */
@Component
public class StaticStockDirectory {

	private static final List<StockSearchResult> STOCKS = List.of(
			new StockSearchResult("TCS", "Tata Consultancy Services"),
			new StockSearchResult("INFY", "Infosys"),
			new StockSearchResult("HDFCBANK", "HDFC Bank"),
			new StockSearchResult("ICICIBANK", "ICICI Bank"),
			new StockSearchResult("SBIN", "State Bank of India"),
			new StockSearchResult("HINDUNILVR", "Hindustan Unilever"),
			new StockSearchResult("ITC", "ITC Limited"),
			new StockSearchResult("RELIANCE", "Reliance Industries"),
			new StockSearchResult("KOTAKBANK", "Kotak Mahindra Bank"),
			new StockSearchResult("LT", "Larsen & Toubro"),
			new StockSearchResult("AXISBANK", "Axis Bank"),
			new StockSearchResult("BAJFINANCE", "Bajaj Finance"),
			new StockSearchResult("MARUTI", "Maruti Suzuki India"),
			new StockSearchResult("ASIANPAINT", "Asian Paints"),
			new StockSearchResult("SUNPHARMA", "Sun Pharmaceutical Industries"),
			new StockSearchResult("TITAN", "Titan Company"),
			new StockSearchResult("WIPRO", "Wipro"),
			new StockSearchResult("HCLTECH", "HCL Technologies"),
			new StockSearchResult("ULTRACEMCO", "UltraTech Cement"),
			new StockSearchResult("NESTLEIND", "Nestle India"),
			new StockSearchResult("BHARTIARTL", "Bharti Airtel"),
			new StockSearchResult("POWERGRID", "Power Grid Corporation of India"),
			new StockSearchResult("NTPC", "NTPC Limited"),
			new StockSearchResult("TATAMOTORS", "Tata Motors"),
			new StockSearchResult("TATASTEEL", "Tata Steel"),
			new StockSearchResult("ADANIENT", "Adani Enterprises"),
			new StockSearchResult("DMART", "Avenue Supermarts"),
			new StockSearchResult("PIDILITIND", "Pidilite Industries"),
			new StockSearchResult("DIVISLAB", "Divi's Laboratories"),
			new StockSearchResult("BAJAJFINSV", "Bajaj Finserv")
	);

	public List<StockSearchResult> search(String query) {
		if (query == null || query.isBlank()) {
			return List.of();
		}
		String needle = query.trim().toLowerCase();
		return STOCKS.stream()
				.filter(s -> s.symbol().toLowerCase().contains(needle) || s.name().toLowerCase().contains(needle))
				.toList();
	}

	public boolean exists(String symbol) {
		return STOCKS.stream().anyMatch(s -> s.symbol().equalsIgnoreCase(symbol));
	}
}
