import { createInterface } from '@/api/createInterface';

export interface DateParams extends Record<string, string> {
    ts_code: string;
    trade_date: string;
    start_date: string;
    end_date: string;
}

const apiDaily = createInterface<DateParams, unknown[]>('GET', '/api/tool/daily');
const apiDailyBasic = createInterface<DateParams, unknown[]>('GET', '/api/tool/daily_basic');
const apiMoneyflow = createInterface<DateParams, unknown[]>('GET', '/api/tool/moneyflow');
const apiTopList = createInterface<void, unknown[]>('GET', '/api/tool/top_list');
const apiWebSearch = createInterface<{ query: string }, unknown>('POST', '/api/tool/web-search');

export const fetchDaily = <T>(params: DateParams): Promise<T[]> => apiDaily(params) as Promise<T[]>;

export const fetchDailyBasic = <T>(params: DateParams): Promise<T[]> => apiDailyBasic(params) as Promise<T[]>;

export const fetchMoneyflow = <T>(params: DateParams): Promise<T[]> => apiMoneyflow(params) as Promise<T[]>;

export const fetchRecentTopList = <T>(): Promise<T[]> => apiTopList() as Promise<T[]>;

export const fetchWebSearch = (query: string) => apiWebSearch({ query });
