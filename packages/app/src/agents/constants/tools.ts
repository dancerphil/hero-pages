import { ALL_TOOLS } from '@/agents/shared/ChatScene';

const toolChineseNamesByVariant = {
    stock: {
        fundamentalDailyOfMonth: '近月基本面',
        marketDailyOfMonth: '近月行情',
        moneyflowOfMonth: '近月资金流',
        topListRecent: '近期龙虎榜',
        webSearchRecentNews: '财经新闻搜索',
    },
    power: {
        webSearch: '联网搜索',
        readUrl: '读取指定网址',
        weatherNow: '实时天气',
        weatherHourly: '逐小时天气预报',
        weatherDaily: '逐日天气预报',
        weatherHourlyHistory: '过去二十四小时天气',
        weatherAlarm: '气象灾害预警',
        airNow: '实时空气质量',
        airHourly: '逐小时空气质量预报',
        addMemory: '新增记忆',
        searchMemory: '搜索记忆',
        getDbSchema: '读取数据库结构',
        getRollingMarket: '读取滚动实盘',
        querySql: '查询数据库',
        querySqlHebei: '查询数据库（河北）',
        publishRecommends: '发布推荐下单',
        placeRollingOrder: '滚动撮合下单',
        proposeRollingOrder: '滚动撮合下单-人工确认',
    },
};

export const toolChineseNameByName: Record<string, string> = {
    ...toolChineseNamesByVariant.stock,
    ...toolChineseNamesByVariant.power,
};

export const toolOptionsByVariant = {
    stock: Object.entries(toolChineseNamesByVariant.stock),
    power: Object.entries(toolChineseNamesByVariant.power),
};

export const toolChineseNameOf = (name: string) =>
    name === ALL_TOOLS ? '全部' : (toolChineseNameByName[name] ?? name);
