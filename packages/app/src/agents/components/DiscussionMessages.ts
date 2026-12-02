import type { DiscussionMessage } from '@/agents/shared/ChatDiscussion';

// 一个 assistant UIMessage 可以包含多个专家段；展示时按持久化 data-agent 边界拆开。
export const splitMessageByAgent = (message: DiscussionMessage): DiscussionMessage[] => {
    if (message.role === 'assistant' && message.parts.length === 0) return [];

    if (message.role !== 'assistant' || !message.parts.some(part => part.type === 'data-agent')) {
        return [message];
    }

    const messages: DiscussionMessage[] = [];
    let agent: Extract<DiscussionMessage['parts'][number], { type: 'data-agent' }> | undefined;
    let parts: DiscussionMessage['parts'] = [];
    const flush = () => {
        if (!agent) return;
        messages.push({
            id: `${message.id}:${agent.id ?? messages.length}`,
            role: 'assistant',
            metadata: { agentName: agent.data.name, createdAt: agent.data.createdAt },
            parts,
        });
    };

    for (const part of message.parts) {
        if (part.type === 'data-agent') {
            if (agent) {
                flush();
                parts = [];
            }
            agent = part;
        }
        else if (agent) {
            parts.push(part);
        }
        else {
            parts.push(part);
        }
    }
    flush();
    return messages;
};

export const toDisplayMessages = (messages: DiscussionMessage[]): DiscussionMessage[] => messages.flatMap(splitMessageByAgent);
