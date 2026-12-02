import { tool, type Tool } from 'ai';
import { format, subDays, subMonths } from 'date-fns';
import { z } from 'zod';
import { fetchDaily, fetchDailyBasic, fetchMoneyflow, fetchRecentTopList } from '@/agents/api/tool';
import { dailyBasicSchema, dailySchema, moneyflowSchema, topListSchema } from './stockSchemas.js';
import type { ToolContext } from './types.js';

export interface ParamsTsCode {
    ts_code: string;
}

type ParamsEmpty = Record<string, never>;

type Daily = z.infer<typeof dailySchema>[number];
type DailyBasic = z.infer<typeof dailyBasicSchema>[number];
type Moneyflow = z.infer<typeof moneyflowSchema>[number];
type TopList = z.infer<typeof topListSchema>[number];

const tsCode = z.string().describe('股票代码，例如 AAPL。上海证券交易所: 添加 .SS 或 .SH 后缀。深圳证券交易所: 添加 .SZ 后缀');

const monthRange = () => {
    const now = new Date();
    return { start_date: format(subMonths(now, 1), 'yyyyMMdd'), end_date: format(subDays(now, 1), 'yyyyMMdd') };
};

export const createMarketDailyOfMonth = (): Tool<ParamsTsCode, Daily[], ToolContext> => tool<ParamsTsCode, Daily[], ToolContext>({
    description: '获取股票最近一月的日线行情',
    inputSchema: z.object({ ts_code: tsCode }),
    outputSchema: dailySchema,
    execute: ({ ts_code }) => fetchDaily<Daily>({ ts_code, trade_date: '', ...monthRange() }),
});

export const createFundamentalDailyOfMonth = (): Tool<ParamsTsCode, DailyBasic[], ToolContext> => tool<ParamsTsCode, DailyBasic[], ToolContext>({
    description: '获取股票最近一月的基本面指标',
    inputSchema: z.object({ ts_code: tsCode }),
    outputSchema: dailyBasicSchema,
    execute: ({ ts_code }) => fetchDailyBasic<DailyBasic>({ ts_code, trade_date: '', ...monthRange() }),
});

export const createMoneyflowOfMonth = (): Tool<ParamsTsCode, Moneyflow[], ToolContext> => tool<ParamsTsCode, Moneyflow[], ToolContext>({
    description: '获取股票最近一月的资金流向数据，分析大单小单成交情况，判别资金动向',
    inputSchema: z.object({ ts_code: tsCode }),
    outputSchema: moneyflowSchema,
    execute: ({ ts_code }) => fetchMoneyflow<Moneyflow>({ ts_code, trade_date: '', ...monthRange() }),
});

export const createTopListRecent = (): Tool<ParamsEmpty, TopList[], ToolContext> => tool<ParamsEmpty, TopList[], ToolContext>({
    description: '获取最近的龙虎榜每日交易明细，展示异常波动的股票及其大单成交情况。龙虎榜显示了日涨跌幅/换手率异常的股票，可用于发现市场热点',
    inputSchema: z.object({}),
    outputSchema: topListSchema,
    execute: async () => fetchRecentTopList<TopList>(),
});
