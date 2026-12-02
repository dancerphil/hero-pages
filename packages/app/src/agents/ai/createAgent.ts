import {
    readUIMessageStream,
    streamText,
    type ModelMessage,
    type Telemetry,
    type ToolSet,
    toUIMessageStream,
} from 'ai';
import { fillTemplate } from '@hero-u/ai/es/fillTemplate.js';
import { v4 } from 'uuid';
import type { DiscussionMessage, DiscussionRecord } from '@/agents/shared/ChatDiscussion';
import type { AgentConfig } from '@/agents/shared/ChatScene';
import { dbAppendMessages } from '../discussion/db.js';
import type { DiscussionWriter } from '../discussion/types.js';
import { extractSpeech } from '../discussion/speech.js';
import { getModel } from './models.js';
import { pickTools } from './createTools.js';

const AGENT_TIMEOUT_MS = 60 * 60 * 1000;
const TOOL_TIMEOUT_MS = 60 * 1000;
const TOOL_OUTPUT_MAX_CHARS = 20000;
const toolOutputTruncateTail = (length: number) =>
    `...[工具返回已截断至前 ${TOOL_OUTPUT_MAX_CHARS} 字符，原始长度约 ${length} 字符，请缩小查询范围或分批获取后再继续]`;

const truncateToolOutput = <T>(value: T): T => {
    if (typeof value !== 'string' || value.length <= TOOL_OUTPUT_MAX_CHARS) return value;
    const tail = toolOutputTruncateTail(value.length);
    return `${value.slice(0, Math.max(0, TOOL_OUTPUT_MAX_CHARS - tail.length))}${tail}` as T;
};

// AI SDK 的 toolMs 目前只发送 AbortSignal，工具忽略信号时仍会一直等待。
// 临时在全局执行边界强制结束等待：https://github.com/vercel/ai/issues/14306
const toolTelemetry: Telemetry = {
    async executeTool({ execute, toolCall, callId, toolCallId }) {
        const startedAt = Date.now();
        const tool = toolCall?.toolName ?? 'unknown';
        const { promise, reject } = Promise.withResolvers<never>();
        const timeout = setTimeout(() => reject(new Error('工具执行超时')), TOOL_TIMEOUT_MS);
        console.log('[discussion] tool started', { callId, toolCallId, tool });
        try {
            const result = await Promise.race([execute(), promise]);
            const truncated = truncateToolOutput(result);
            console.log('[discussion] tool completed', {
                callId,
                toolCallId,
                tool,
                durationMs: Date.now() - startedAt,
                truncated: truncated !== result,
            });
            return truncated;
        }
        finally {
            clearTimeout(timeout);
        }
    },
};

const discussionSystemPrompt = `严格执行最后一条用户消息中的当前角色指令。
历史消息是其他角色已经完成的发言，只用于理解上下文，不要代替其他角色发言。`;

interface AgentSpeakInput {
    history: ModelMessage[];
    writer: DiscussionWriter;
}

interface CreateAgentInput {
    config: AgentConfig;
    discussion: DiscussionRecord;
    tools: ToolSet;
}

export interface Agent extends AgentConfig {
    speak: (input: AgentSpeakInput) => Promise<void>;
}

export const createAgent = ({ config, discussion, tools }: CreateAgentInput): Agent => {
    const agentTools = pickTools(tools, config.toolNames);
    const speak = async ({ history, writer }: AgentSpeakInput): Promise<void> => {
        const startedAt = Date.now();
        console.log('[discussion] agent started', {
            discussionUuid: discussion.uuid,
            agent: config.name,
        });
        const prompt = fillTemplate(config.prompt, discussion.params);
        const agentPart = {
            type: 'data-agent' as const,
            id: v4(),
            data: { name: config.name, createdAt: new Date().toISOString() },
        };
        writer.write(agentPart);

        const result = streamText({
            model: getModel(discussion.params['模型id']),
            system: discussionSystemPrompt,
            messages: [...history, { role: 'user', content: prompt }],
            tools: agentTools,
            stopWhen: () => false,
            timeout: { totalMs: AGENT_TIMEOUT_MS, toolMs: TOOL_TIMEOUT_MS },
            telemetry: { integrations: [toolTelemetry] },
        });
        const [live, recorded] = toUIMessageStream<ToolSet, DiscussionMessage>({
            stream: result.stream,
            tools: agentTools,
            sendStart: false,
            sendFinish: false,
            onError: error => error instanceof Error ? error.message : String(error),
        }).tee();
        for await (const chunk of live) writer.write(chunk);

        const updates = readUIMessageStream<DiscussionMessage>({ stream: recorded });
        let speechMessage: DiscussionMessage | undefined;
        for await (const update of updates) {
            speechMessage = update;
        }
        if (speechMessage) {
            await dbAppendMessages(discussion.uuid, [{ ...speechMessage, id: v4(), parts: [agentPart, ...speechMessage.parts] }]);
        }

        history.push({ role: 'user', content: prompt });
        const speech = extractSpeech(await result.responseMessages);
        if (speech) {
            history.push({ role: 'assistant', content: speech });
        }
        else {
            console.warn('[discussion] agent produced no speech', {
                discussionUuid: discussion.uuid,
                agent: config.name,
            });
        }
        const usage = await result.totalUsage;
        console.log('[discussion] agent completed', {
            discussionUuid: discussion.uuid,
            agent: config.name,
            durationMs: Date.now() - startedAt,
            inputTokens: usage.inputTokens,
            cachedInputTokens: usage.inputTokenDetails.cacheReadTokens,
            outputTokens: usage.outputTokens,
            reasoningTokens: usage.outputTokenDetails.reasoningTokens,
        });
    };
    return { ...config, speak };
};
