package com.equityhut.backend.stock;

import com.equityhut.backend.aigateway.AiGatewayService;
import com.equityhut.backend.aigateway.AiResult;
import com.equityhut.backend.aigateway.dto.StockAnalysis;
import com.equityhut.backend.aigateway.exception.AiUnavailableException;
import com.equityhut.backend.common.exception.NotFoundException;
import com.equityhut.backend.stock.dto.StockSearchResult;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StockService {

	private final StaticStockDirectory stockDirectory;
	private final AiGatewayService aiGatewayService;

	public StockService(StaticStockDirectory stockDirectory, AiGatewayService aiGatewayService) {
		this.stockDirectory = stockDirectory;
		this.aiGatewayService = aiGatewayService;
	}

	public List<StockSearchResult> search(String query) {
		return stockDirectory.search(query);
	}

	public StockAnalysis getStockAnalysis(String symbol) {
		String normalized = symbol.trim().toUpperCase();
		if (!stockDirectory.exists(normalized)) {
			throw new NotFoundException("No research is available for symbol " + normalized + ".");
		}

		AiResult<StockAnalysis> result = aiGatewayService.analyzeStock(normalized);
		if (result instanceof AiResult.Success<StockAnalysis> success) {
			return success.data();
		}
		AiResult.Degraded<StockAnalysis> degraded = (AiResult.Degraded<StockAnalysis>) result;
		throw new AiUnavailableException(degraded.reason());
	}
}
