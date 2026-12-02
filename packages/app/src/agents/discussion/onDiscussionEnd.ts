import type { DiscussionMessage, DiscussionRecord } from '@/agents/shared/ChatDiscussion';
import { summarizeTitle } from './utils.js';

interface OnDiscussionEndInput {
    discussion: DiscussionRecord;
    messages: DiscussionMessage[];
}

export const onDiscussionEnd = ({
    discussion,
    messages,
}: OnDiscussionEndInput): void => {
    const initialRun = !discussion.messages.some(message => message.role === 'assistant');
    if (!initialRun) return;
    // 标题总结在后台异步进行：避免非流式 generateText 在 onEnd 里阻塞讨论流收尾，
    // 也避免标题失败把整段讨论流带崩。讨论流结束后立即关闭，标题完成后再回写 DB。
    void summarizeTitle(discussion, messages);
};
