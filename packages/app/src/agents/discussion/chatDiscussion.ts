import { executeDiscussion } from './discussionJob.js';
import { dbAppendMessages, dbGetDiscussionMeta } from './db.js';
import type { ChatDiscussionInput } from './types.js';

export const chatDiscussion = async ({
    discussionUuid,
    message,
}: ChatDiscussionInput): Promise<void> => {
    await dbGetDiscussionMeta(discussionUuid);
    await dbAppendMessages(discussionUuid, [
        { ...message, metadata: { createdAt: new Date().toISOString() } },
    ]);
    executeDiscussion(discussionUuid);
};
