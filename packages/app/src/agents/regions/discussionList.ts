import { createRegion } from 'region-react';
import type { DiscussionSummary } from '@/agents/shared/ChatDiscussion';
import { apiGetDiscussionList } from '@/agents/api/discussion';

const discussionListRegion = createRegion<DiscussionSummary[]>([]);

export const useDiscussionList = discussionListRegion.useValue;
export const loadDiscussionList = discussionListRegion.loadBy(
    apiGetDiscussionList,
);
