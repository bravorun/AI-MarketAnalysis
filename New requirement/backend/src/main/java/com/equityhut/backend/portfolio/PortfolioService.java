package com.equityhut.backend.portfolio;

import com.equityhut.backend.aigateway.AiGatewayService;
import com.equityhut.backend.aigateway.AiResult;
import com.equityhut.backend.aigateway.dto.LivePriceQuote;
import com.equityhut.backend.aigateway.dto.LivePricesResult;
import com.equityhut.backend.aigateway.dto.PortfolioHoldingSnapshot;
import com.equityhut.backend.aigateway.dto.PortfolioSnapshot;
import com.equityhut.backend.common.exception.NotFoundException;
import com.equityhut.backend.common.exception.ValidationException;
import com.equityhut.backend.portfolio.dto.AddHoldingRequest;
import com.equityhut.backend.portfolio.dto.HoldingResponse;
import com.equityhut.backend.portfolio.dto.PortfolioSummaryResponse;
import com.equityhut.backend.portfolio.dto.UpdateHoldingRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class PortfolioService {

	private static final String PRICE_SOURCE_AI_ESTIMATE = "AI_ESTIMATE";
	private static final String PRICE_SOURCE_UNAVAILABLE = "UNAVAILABLE";

	private final PortfolioRepository portfolioRepository;
	private final AiGatewayService aiGatewayService;

	public PortfolioService(PortfolioRepository portfolioRepository, AiGatewayService aiGatewayService) {
		this.portfolioRepository = portfolioRepository;
		this.aiGatewayService = aiGatewayService;
	}

	@Transactional(readOnly = true)
	public List<HoldingResponse> getHoldings(Long userId) {
		List<Portfolio> holdings = portfolioRepository.findByUserId(userId);
		if (holdings.isEmpty()) {
			return List.of();
		}

		List<String> symbols = holdings.stream().map(Portfolio::getSymbol).distinct().toList();
		AiResult<LivePricesResult> priceResult = aiGatewayService.getLivePrices(symbols);
		Map<String, BigDecimal> priceBySymbol = priceResult instanceof AiResult.Success<LivePricesResult> success
				? success.data().prices().stream().collect(Collectors.toMap(LivePriceQuote::symbol, LivePriceQuote::price))
				: Map.of();

		return holdings.stream().map(holding -> toResponse(holding, priceBySymbol)).toList();
	}

	@Transactional(readOnly = true)
	public PortfolioSummaryResponse getSummary(Long userId) {
		List<HoldingResponse> holdings = getHoldings(userId);
		BigDecimal totalInvested = holdings.stream().map(HoldingResponse::investedValue).reduce(BigDecimal.ZERO, BigDecimal::add);
		BigDecimal totalCurrent = holdings.stream().map(HoldingResponse::currentValue).reduce(BigDecimal.ZERO, BigDecimal::add);
		BigDecimal pnlPercent = percentChange(totalInvested, totalCurrent);
		return new PortfolioSummaryResponse(totalInvested, totalCurrent, pnlPercent);
	}

	@Transactional
	public HoldingResponse addHolding(Long userId, AddHoldingRequest request) {
		String normalizedSymbol = normalizeSymbol(request.symbol());
		Portfolio holding = new Portfolio(userId, normalizedSymbol, request.shares(), request.avgPrice());
		portfolioRepository.save(holding);
		return toResponse(holding, fetchPrices(List.of(normalizedSymbol)));
	}

	@Transactional
	public HoldingResponse updateHolding(Long userId, Long holdingId, UpdateHoldingRequest request) {
		Portfolio holding = requireOwnedHolding(userId, holdingId);
		if (request.shares() != null) {
			holding.setShares(request.shares());
		}
		if (request.avgPrice() != null) {
			holding.setAvgPrice(request.avgPrice());
		}
		portfolioRepository.save(holding);
		return toResponse(holding, fetchPrices(List.of(holding.getSymbol())));
	}

	@Transactional
	public void deleteHolding(Long userId, Long holdingId) {
		Portfolio holding = requireOwnedHolding(userId, holdingId);
		portfolioRepository.delete(holding);
	}

	public PortfolioSnapshot toSnapshot(Long userId) {
		List<PortfolioHoldingSnapshot> snapshot = portfolioRepository.findByUserId(userId).stream()
				.map(h -> new PortfolioHoldingSnapshot(h.getSymbol(), h.getShares(), h.getAvgPrice()))
				.toList();
		return new PortfolioSnapshot(snapshot);
	}

	private Portfolio requireOwnedHolding(Long userId, Long holdingId) {
		return portfolioRepository.findByIdAndUserId(holdingId, userId)
				.orElseThrow(() -> new NotFoundException("Holding not found."));
	}

	private Map<String, BigDecimal> fetchPrices(List<String> symbols) {
		AiResult<LivePricesResult> result = aiGatewayService.getLivePrices(symbols);
		return result instanceof AiResult.Success<LivePricesResult> success
				? success.data().prices().stream().collect(Collectors.toMap(LivePriceQuote::symbol, LivePriceQuote::price))
				: Map.of();
	}

	private HoldingResponse toResponse(Portfolio holding, Map<String, BigDecimal> priceBySymbol) {
		BigDecimal investedValue = holding.getAvgPrice().multiply(BigDecimal.valueOf(holding.getShares()));
		BigDecimal currentPrice = priceBySymbol.get(holding.getSymbol());
		String priceSource = currentPrice != null ? PRICE_SOURCE_AI_ESTIMATE : PRICE_SOURCE_UNAVAILABLE;
		if (currentPrice == null) {
			currentPrice = holding.getAvgPrice();
		}
		BigDecimal currentValue = currentPrice.multiply(BigDecimal.valueOf(holding.getShares()));
		BigDecimal pnl = currentValue.subtract(investedValue);
		BigDecimal pnlPercent = percentChange(investedValue, currentValue);

		return new HoldingResponse(
				holding.getId(),
				holding.getSymbol(),
				holding.getShares(),
				holding.getAvgPrice().setScale(2, RoundingMode.HALF_UP),
				currentPrice.setScale(2, RoundingMode.HALF_UP),
				currentValue.setScale(2, RoundingMode.HALF_UP),
				investedValue.setScale(2, RoundingMode.HALF_UP),
				pnl.setScale(2, RoundingMode.HALF_UP),
				pnlPercent,
				priceSource
		);
	}

	private BigDecimal percentChange(BigDecimal from, BigDecimal to) {
		if (from == null || from.compareTo(BigDecimal.ZERO) == 0) {
			return BigDecimal.ZERO;
		}
		return to.subtract(from)
				.divide(from, 4, RoundingMode.HALF_UP)
				.multiply(BigDecimal.valueOf(100))
				.setScale(2, RoundingMode.HALF_UP);
	}

	private String normalizeSymbol(String symbol) {
		String normalized = symbol.trim().toUpperCase();
		if (!normalized.matches("^[A-Z0-9]{1,10}$")) {
			throw new ValidationException("Stock symbol must be alphanumeric, up to 10 characters.");
		}
		return normalized;
	}
}
