import { createInterface } from '@/api/createInterface';

export interface Stock {
    ts_code: string;
    name: string;
    cnspell: string;
}

export const apiListStocks = createInterface<void, Stock[]>('GET', '/api/tool/stocks');
