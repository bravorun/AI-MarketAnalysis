package com.equityhut.backend.watchlist;

import com.equityhut.backend.common.exception.NotFoundException;
import com.equityhut.backend.common.exception.ValidationException;
import com.equityhut.backend.watchlist.dto.AddWatchlistRequest;
import com.equityhut.backend.watchlist.dto.WatchlistItemResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class WatchlistService {

	private final WatchlistRepository watchlistRepository;

	public WatchlistService(WatchlistRepository watchlistRepository) {
		this.watchlistRepository = watchlistRepository;
	}

	@Transactional(readOnly = true)
	public List<WatchlistItemResponse> getWatchlist(Long userId) {
		return watchlistRepository.findByUserId(userId).stream()
				.map(w -> new WatchlistItemResponse(w.getId(), w.getSymbol()))
				.toList();
	}

	@Transactional
	public WatchlistItemResponse addToWatchlist(Long userId, AddWatchlistRequest request) {
		String symbol = request.symbol().trim().toUpperCase();
		if (watchlistRepository.existsByUserIdAndSymbol(userId, symbol)) {
			throw new ValidationException("Symbol is already on your watchlist.");
		}
		Watchlist saved = watchlistRepository.save(new Watchlist(userId, symbol));
		return new WatchlistItemResponse(saved.getId(), saved.getSymbol());
	}

	@Transactional
	public void removeFromWatchlist(Long userId, Long id) {
		Watchlist item = watchlistRepository.findByIdAndUserId(id, userId)
				.orElseThrow(() -> new NotFoundException("Watchlist item not found."));
		watchlistRepository.delete(item);
	}
}
