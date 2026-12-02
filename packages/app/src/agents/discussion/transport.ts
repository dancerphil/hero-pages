import type { ChatTransport } from 'ai';
import type { DiscussionMessage } from '@/agents/shared/ChatDiscussion';
import { chatDiscussion } from './chatDiscussion';
import type { DiscussionChunk } from './types';
import { subscribeDiscussion } from './subscribeDiscussion';

// 讨论在浏览器内执行：useChat 只负责展示，发言流由 chatDiscussion 驱动，job 保留在模块内存中，切换页面后可重新订阅。
export const discussionTransport: ChatTransport<DiscussionMessage> = {
    sendMessages: async ({ chatId, messages }) => {
        await chatDiscussion({ discussionUuid: chatId, message: messages.at(-1) as DiscussionMessage });
        return subscribeDiscussion(chatId) as ReadableStream<DiscussionChunk>;
    },
    reconnectToStream: async ({ chatId }) => subscribeDiscussion(chatId) ?? null,
};
