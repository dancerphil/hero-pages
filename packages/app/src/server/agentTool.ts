import { Hono } from 'hono';
import { webSearch } from '@hero-u/ai';
import { requireUser, type AppEnv } from './session';

interface StockRow {
    ts_code: string;
    name: string;
    cnspell: string | null;
}

const CACHE_SECONDS = 600;
const WEB_SEARCH_MODEL = 'deepseek/deepseek-v4-flash:online';
const NEWS_PROMPT = (query: string) => `请搜索与以下查询最相关的近期财经新闻，并优先近30天信息。查询：${query}`;

const DAILY_FIELDS = ['ts_code', 'trade_date', 'open', 'high', 'low', 'close',
    'pre_close', 'change', 'pct_chg', 'vol', 'amount'];

const DAILY_BASIC_FIELDS = ['ts_code', 'trade_date', 'close', 'turnover_rate', 'turnover_rate_f',
    'volume_ratio', 'pe', 'pe_ttm', 'pb', 'ps', 'ps_ttm', 'dv_ratio', 'dv_ttm',
    'total_share', 'float_share', 'free_share', 'total_mv', 'circ_mv'];

interface TushareResponse {
    code: number;
    msg: string | null;
    data: { fields: string[]; items: unknown[][] } | null;
}

const callTushare = async (
    token: string,
    input: { apiName: string; params?: Record<string, string>; fields?: string[] },
): Promise<Record<string, unknown>[]> => {
    const response = await fetch('https://api.tushare.pro', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ api_name: input.apiName, token, params: input.params ?? {}, fields: input.fields ?? [] }),
    });
    const result = await response.json() as TushareResponse;
    if (result.code !== 0) throw new Error(result.msg ?? 'tushare 请求失败');
    if (!result.data) return [];

    const { fields, items } = result.data;
    return items.map(item => Object.fromEntries(fields.map((field, index) => [field, item[index] ?? null])));
};

const cached = async <T>(key: string, produce: () => Promise<T>): Promise<T> => {
    const cacheKey = new Request(`https://tushare.cache/${encodeURIComponent(key)}`);
    const hit = await caches.default.match(cacheKey);
    if (hit) return hit.json() as Promise<T>;
    const value = await produce();
    await caches.default.put(cacheKey, Response.json(value, {
        headers: { 'Cache-Control': `max-age=${CACHE_SECONDS}` },
    }));
    return value;
};

const shanghaiDate = (daysAgo: number) => {
    const date = new Date(Date.now() + 8 * 60 * 60 * 1000 - daysAgo * 24 * 60 * 60 * 1000);
    return date.toISOString().slice(0, 10).replaceAll('-', '');
};

const dateParams = (query: (key: string) => string | undefined) =>
    Object.fromEntries(['ts_code', 'trade_date', 'start_date', 'end_date'].map(key => [key, query(key) ?? '']));

export const agentToolRoutes = new Hono<AppEnv>()
    .get('/stocks', requireUser, async (c) => {
        const { results } = await c.env.DB.prepare('SELECT ts_code, name, cnspell FROM stock').all<StockRow>();
        return c.json(results);
    })
    .get('/daily', requireUser, async (c) => {
        const params = dateParams(key => c.req.query(key));
        const data = await cached(`daily:${JSON.stringify(params)}`, () =>
            callTushare(c.env.TUSHARE_TOKEN, { apiName: 'daily', params, fields: DAILY_FIELDS }));
        return c.json(data);
    })
    .get('/daily_basic', requireUser, async (c) => {
        const params = dateParams(key => c.req.query(key));
        const data = await cached(`daily_basic:${JSON.stringify(params)}`, () =>
            callTushare(c.env.TUSHARE_TOKEN, { apiName: 'daily_basic', params, fields: DAILY_BASIC_FIELDS }));
        return c.json(data);
    })
    .get('/moneyflow', requireUser, async (c) => {
        const params = dateParams(key => c.req.query(key));
        const data = await cached(`moneyflow:${JSON.stringify(params)}`, () =>
            callTushare(c.env.TUSHARE_TOKEN, { apiName: 'moneyflow', params }));
        return c.json(data);
    })
    .get('/top_list', requireUser, async (c) => {
        const tradeDate = c.req.query('trade_date') ?? '';
        const data = await cached(`top_list:${tradeDate}`, async () => {
            if (tradeDate) return callTushare(c.env.TUSHARE_TOKEN, { apiName: 'top_list', params: { trade_date: tradeDate } });
            for (const daysAgo of [0, 1, 2]) {
                const result = await callTushare(c.env.TUSHARE_TOKEN, { apiName: 'top_list', params: { trade_date: shanghaiDate(daysAgo) } });
                if (result.length > 0) return result;
            }
            return [];
        });
        return c.json(data);
    })
    .post('/web-search', requireUser, async (c) => {
        const { query } = await c.req.json<{ query: string }>();
        const results = await webSearch({
            apiKey: c.env.OPENROUTER_API_KEY,
            model: WEB_SEARCH_MODEL,
            query,
            maxResults: 8,
            prompt: NEWS_PROMPT,
        });
        return c.json(results);
    });
