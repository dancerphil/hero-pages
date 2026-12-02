import type { DiscussionRecord } from '@/agents/shared/ChatDiscussion';
import { provinceTradingPeriods } from '@/agents/shared/ChatProvinces';
import { currentDateTime } from '../utils/date.js';
import { executeDiscussion } from './discussionJob.js';
import {
    dbAppendMessages,
    dbCreateDiscussion,
    dbGetDiscussion,
} from './db.js';
import type { CreateDiscussionInput } from './types.js';
import { createWarmUpMessage } from './utils.js';

export const startDiscussion = async (input: CreateDiscussionInput): Promise<DiscussionRecord> => {
    const province = input.params['省份'];
    const promptSegmentValues = Object.fromEntries(
        input.scene.promptSegments?.map(segment => [segment.name, segment.value]) ?? [],
    );
    const normalizedInput = {
        ...input,
        params: {
            ...input.params,
            ...(province ? { 当前省份交易时段: provinceTradingPeriods[province] } : {}),
            当前时间: currentDateTime(),
            ...promptSegmentValues,
        },
    };
    const discussion = await dbCreateDiscussion(normalizedInput);
    await dbAppendMessages(discussion.uuid, [createWarmUpMessage(normalizedInput)]);
    executeDiscussion(discussion.uuid);
    return dbGetDiscussion(discussion.uuid);
};
