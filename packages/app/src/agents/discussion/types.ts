import type {
    InferUIMessageChunk,
    UIMessageStreamWriter,
} from 'ai';
import type {
    DiscussionMessage,
    DiscussionParams,
} from '@/agents/shared/ChatDiscussion';
import type { Scene } from '@/agents/shared/ChatScene';

export interface StartDiscussionRequest {
    sceneUuid: string;
    params: Record<string, string>;
}

export interface ChatRequest {
    message: unknown;
}

export interface DiscussionRow {
    uuid: string;
    title: string;
    scene: string;
    params: string;
    created_at: Date;
    updated_at: Date;
}

export interface DiscussionMessageRow {
    discussion_uuid: string;
    seq: number;
    rest: string;
}

export interface CreateDiscussionInput {
    scene: Scene;
    title: string;
    params: DiscussionParams;
}

export interface ChatDiscussionInput {
    discussionUuid: string;
    message: DiscussionMessage;
}

export type DiscussionChunk = InferUIMessageChunk<DiscussionMessage>;

export interface DiscussionJob {
    chunks: DiscussionChunk[];
    subscribers: Set<ReadableStreamDefaultController<DiscussionChunk>>;
}

export type DiscussionWriter = UIMessageStreamWriter<DiscussionMessage>;

export interface WarmUpMessageParameters {
    scene: Scene;
    params: Record<string, string>;
}
