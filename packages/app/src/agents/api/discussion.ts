import type { DiscussionRecord, DiscussionSummary } from '@/agents/shared/ChatDiscussion';
import { startDiscussion } from '@/agents/discussion/startDiscussion';
import { dbDeleteDiscussion, dbGetDiscussion, dbListDiscussions } from '@/agents/discussion/db';
import { getUser } from '@/agents/regions/auth';
import { getScene } from '@/agents/regions/scenes';
import type { ResultMessage } from './types';

export interface ParamsStartDiscussion {
    sceneUuid: string;
    params: Record<string, string>;
}

interface ParamsUuid {
    uuid: string;
}

export const apiStartDiscussion = async ({ sceneUuid, params }: ParamsStartDiscussion): Promise<DiscussionRecord> => {
    const scene = getScene(sceneUuid);
    if (!scene) throw new Error(`未找到场景：${sceneUuid}`);
    const user = getUser();
    return startDiscussion({
        scene,
        title: scene.name,
        params: {
            ...params,
            发起人: user.username,
            发起人id: String(user.id),
        },
    });
};

export const apiGetDiscussionList = (): Promise<DiscussionSummary[]> => dbListDiscussions();

export const apiGetDiscussion = async ({ uuid }: ParamsUuid): Promise<DiscussionRecord & { username?: string }> => {
    const discussion = await dbGetDiscussion(uuid);
    return { ...discussion, username: discussion.params['发起人'] };
};

export const apiDeleteDiscussion = async ({ uuid }: ParamsUuid): Promise<ResultMessage> => {
    await dbDeleteDiscussion(uuid);
    return { message: '讨论已删除' };
};
