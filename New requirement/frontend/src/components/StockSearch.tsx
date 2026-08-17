import { useEffect, useMemo, useState } from 'react';
import { Autocomplete, IconButton, InputAdornment, TextField } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useNavigate } from 'react-router-dom';
import { searchStocks } from '../api/stock';
import type { StockSearchResult } from '../api/types';

export function StockSearch({ compact = false }: { compact?: boolean }) {
  const navigate = useNavigate();
  const [inputValue, setInputValue] = useState('');
  const [options, setOptions] = useState<StockSearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const query = inputValue.trim();
    if (!query) {
      setOptions([]);
      return;
    }
    setLoading(true);
    const timer = setTimeout(() => {
      searchStocks(query)
        .then(setOptions)
        .catch(() => setOptions([]))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(timer);
  }, [inputValue]);

  const goToSymbol = (symbol: string) => {
    if (!symbol.trim()) return;
    navigate(`/stocks/${symbol.trim().toUpperCase()}`);
    setInputValue('');
    setOptions([]);
  };

  const bestMatch = useMemo(() => {
    const needle = inputValue.trim().toLowerCase();
    return options.find((o) => o.symbol.toLowerCase() === needle) ?? options[0];
  }, [options, inputValue]);

  return (
    <Autocomplete<StockSearchResult, false, false, true>
      freeSolo
      loading={loading}
      options={options}
      filterOptions={(opts) => opts}
      sx={{ width: compact ? 220 : 320 }}
      inputValue={inputValue}
      onInputChange={(_, value) => setInputValue(value)}
      getOptionLabel={(option) => (typeof option === 'string' ? option : `${option.symbol} — ${option.name}`)}
      onChange={(_, value) => {
        if (value && typeof value !== 'string') {
          goToSymbol(value.symbol);
        }
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          size="small"
          placeholder="Search stocks…"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              goToSymbol(bestMatch?.symbol ?? inputValue);
            }
          }}
          slotProps={{
            ...params.slotProps,
            input: {
              ...params.slotProps.input,
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton size="small" aria-label="Go" onClick={() => goToSymbol(bestMatch?.symbol ?? inputValue)}>
                    <SearchIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />
      )}
    />
  );
}
