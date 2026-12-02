import { tool } from 'ai';
import { z } from 'zod';
import { fetchWebSearch } from '@/agents/api/tool';

export const createWebSearchRecentNews = () => tool({
    description: '基于 query 执行网络搜索，返回近期财经新闻结果与来源链接，query 例如：A股 银行板块 最新消息、特斯拉 财报 影响、芯片行业 政策。',
    inputSchema: z.object({ query: z.string().describe('搜索查询') }),
    execute: ({ query }) => fetchWebSearch(query),
});
