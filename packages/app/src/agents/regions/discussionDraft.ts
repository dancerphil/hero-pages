import { createRegion } from 'region-react';

// 触发分析前的表单草稿；开始后立即拿到 uuid 并跳转到 /discussion/:uuid，本页不再持有"当前讨论"状态。
// params 由 scene 的 paramsSegments（输入参数）对应字段写入。
export interface DiscussionDraft {
    sceneUuid: string;
    params: Record<string, string>;
}

const draftRegion = createRegion<DiscussionDraft>({ sceneUuid: '', params: {} });

export const useDiscussionDraft = draftRegion.useValue;
export const setDiscussionDraft = draftRegion.set;
export const resetDiscussionDraft = draftRegion.reset;
