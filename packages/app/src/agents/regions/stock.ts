import { createRegion } from 'region-react';
import { apiListStocks, type Stock } from '@/agents/api/stock';

export const stocksRegion = createRegion<Stock[]>([]);

export const useStocks = stocksRegion.useValue;
export const useStocksLoading = stocksRegion.useLoading;
export const loadStocks = stocksRegion.loadBy(
    apiListStocks,
);
