import type { DiscussionRecord } from '@/agents/shared/ChatDiscussion';

export interface DiscussionWithOwner extends DiscussionRecord {
    username?: string;
    email?: string;
}
