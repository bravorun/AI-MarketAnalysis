package com.equityhut.backend.stock;

import com.equityhut.backend.aigateway.dto.StockAnalysis;
import com.equityhut.backend.common.ApiResponse;
import com.equityhut.backend.stock.dto.StockSearchResult;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stocks")
public class StockController {

	private final StockService stockService;

	public StockController(StockService stockService) {
		this.stockService = stockService;
	}

	@GetMapping("/search")
	public ApiResponse<List<StockSearchResult>> search(@RequestParam("q") String query) {
		return ApiResponse.ok(stockService.search(query));
	}

	@GetMapping("/{symbol}")
	public ApiResponse<StockAnalysis> getStock(@PathVariable String symbol) {
		return ApiResponse.ok(stockService.getStockAnalysis(symbol));
	}
}
