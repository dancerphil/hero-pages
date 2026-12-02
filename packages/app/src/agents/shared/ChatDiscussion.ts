import type { UIMessage, UITools } from 'ai';
import type { Scene } from './ChatScene.js';

export interface DiscussionMessageMetadata {
    agentName?: string;
    createdAt: string;
}

export interface DiscussionAgentData {
    name: string;
    createdAt: string;
}

export type DiscussionMessage = UIMessage<
    DiscussionMessageMetadata,
    { agent: DiscussionAgentData },
    UITools
>;

export interface DiscussionParams extends Record<string, string> {
    发起人: string;
    发起人id: string;
}

export interface DiscussionRecord {
    uuid: string;
    title: string;
    scene: Scene;
    params: DiscussionParams;
    messages: DiscussionMessage[];
    createdAt: string;
    updatedAt: string;
}

export type DiscussionSummary = Pick<DiscussionRecord, 'uuid' | 'title' | 'createdAt'>;
