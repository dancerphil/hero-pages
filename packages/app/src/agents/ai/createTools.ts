import type { ToolSet } from 'ai';
import { ALL_TOOLS } from '@/agents/shared/ChatScene';
import { createWebSearchRecentNews } from '../tools/search.js';
import {
    createFundamentalDailyOfMonth,
    createMarketDailyOfMonth,
    createMoneyflowOfMonth,
    createTopListRecent,
} from '../tools/stock.js';

export const createTools = (): ToolSet => ({
    marketDailyOfMonth: createMarketDailyOfMonth(),
    fundamentalDailyOfMonth: createFundamentalDailyOfMonth(),
    moneyflowOfMonth: createMoneyflowOfMonth(),
    topListRecent: createTopListRecent(),
    webSearchRecentNews: createWebSearchRecentNews(),
});

export const pickTools = (tools: ToolSet, names?: string[]): ToolSet => {
    if (names?.includes(ALL_TOOLS)) return tools;
    const picked: ToolSet = {};
    names?.forEach((name) => {
        if (tools[name]) picked[name] = tools[name];
    });
    return picked;
};
