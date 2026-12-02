import type { MantineColorName } from '@hero-u/mantine';

export type BuiltinSegment =
    | '当前时间'
    | '当前省份交易时段';

// 输入参数：发起讨论时由用户选择，参数名固定即 params 键
export type ParamsSegment =
    | '模型id'
    | '股票'
    | '省份'
    | '目标日期'
    | '目标日期段';

export interface PromptSegment {
    name: string;
    value: string;
}

export interface CronTask {
    pattern: string;
    params: Record<string, string>;
    waitForToolsAvailable?: string[];
}

export const WAITABLE_TOOLS = ['getRollingMarket'] as const;

export interface AgentConfig {
    name: string;
    prompt: string;
    toolNames?: string[];
    color?: MantineColorName;
}

// 工具选择的“全部”哨兵值：toolNames 里出现它时不再过滤，使用全部工具
export const ALL_TOOLS = '*';

export interface SceneOwner {
    id: number;
    username: string;
}

export interface Scene {
    uuid: string;
    name: string;
    owner?: SceneOwner;
    cronTasks?: CronTask[];
    warmUpPrompt?: string;
    titleSummarizePrompt?: string;
    builtinSegments?: BuiltinSegment[];
    paramsSegments?: ParamsSegment[];
    promptSegments?: PromptSegment[];
    agents: AgentConfig[];
    chatAgent?: Partial<AgentConfig>;
}
