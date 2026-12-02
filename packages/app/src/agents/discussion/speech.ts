import { convertToModelMessages, pruneMessages, type ModelMessage } from 'ai';
import type { DiscussionMessage } from '@/agents/shared/ChatDiscussion';

const textOf = (message: ModelMessage): string =>
    typeof message.content === 'string'
        ? message.content
        : message.content.filter(part => part.type === 'text').map(part => part.text).join('\n');

// thinking 和 tool 调用不进入后续上下文：既是噪音，也会撑爆上下文窗口。
export const toSpeechHistory = async (messages: DiscussionMessage[]): Promise<ModelMessage[]> =>
    pruneMessages({
        messages: await convertToModelMessages<DiscussionMessage>(messages, {
            ignoreIncompleteToolCalls: true,
            convertDataPart: part => ({ type: 'text', text: `${part.data.name}：` }),
        }),
        reasoning: 'all',
        toolCalls: 'all',
        emptyMessages: 'remove',
    });

export const extractSpeech = (responseMessages: ModelMessage[]): string =>
    responseMessages.filter(message => message.role === 'assistant').map(textOf).findLast(Boolean) ?? '';
