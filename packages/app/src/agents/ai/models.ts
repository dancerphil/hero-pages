import { type ModelSelectOption } from '@hero-u/mantine';
import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import type { LanguageModel } from 'ai';
import { defaultModelId, models as generatedModels, type ModelItem } from '@/agents/shared/AiGeneratedModels';

// provider 分组标题的补充说明，key 为模型 id 第一段
export const providerDescription: Record<string, string> = {
    openrouter: 'OpenRouter 提供的 api 服务',
};

// 两份清单都只含 id 与倍率；展示层派生：provider 取 id 第一段，name 取最后一段，默认模型追加“(默认)”。
const toOption = ({ id, multiplier }: ModelItem): ModelSelectOption => ({
    id,
    multiplier,
    provider: id.split('/')[0],
    name: `${id.split('/').at(-1)}${id === defaultModelId ? ' (默认)' : ''}`,
});

// 模型只走 OpenRouter：请求经服务端 /api/ai/openrouter 透传，api-key 不进入前端。
export const models: ModelSelectOption[] = generatedModels
    .filter(({ id }) => id.startsWith('openrouter/'))
    .map(toOption);

const openrouter = createOpenRouter({ baseURL: '/api/ai/openrouter/v1', apiKey: '' });

export const getModel = (modelId: string): LanguageModel => openrouter((modelId || defaultModelId).replace(/^openrouter\//, ''));

export const defaultModel = getModel(defaultModelId);
