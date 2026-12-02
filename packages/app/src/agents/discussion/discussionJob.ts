import { createUIMessageStream } from 'ai';
import { v4 } from 'uuid';
import type { DiscussionMessage } from '@/agents/shared/ChatDiscussion';
import { dbGetDiscussion } from './db.js';
import { onDiscussionEnd } from './onDiscussionEnd.js';
import { execute } from './execute.js';
import type { DiscussionChunk, DiscussionJob } from './types.js';

export const discussionJobs = new Map<string, DiscussionJob>();

const publish = (job: DiscussionJob, chunk: DiscussionChunk): void => {
    job.chunks.push(chunk);
    for (const subscriber of job.subscribers) {
        try {
            subscriber.enqueue(chunk);
        }
        catch {
            job.subscribers.delete(subscriber);
            console.log('[discussion-stream] subscriber delivery ended', {
                subscriberCount: job.subscribers.size,
            });
        }
    }
};

const closeSubscribers = (job: DiscussionJob): void => {
    const subscriberCount = job.subscribers.size;
    for (const subscriber of job.subscribers) {
        try {
            subscriber.close();
        }
        catch {
            // 订阅者已经断开不影响任务完成。
        }
    }
    job.subscribers.clear();
    if (subscriberCount > 0) {
        console.log('[discussion-stream] subscribers closed', { subscriberCount });
    }
};

export const executeDiscussion = async (discussionUuid: string) => {
    if (discussionJobs.has(discussionUuid)) throw new Error('discussion 正在运行');

    const job: DiscussionJob = {
        chunks: [],
        subscribers: new Set(),
    };
    discussionJobs.set(discussionUuid, job);

    const startedAt = Date.now();
    console.log('[discussion-job] started', { discussionUuid });
    try {
        const discussion = await dbGetDiscussion(discussionUuid);
        const stream = createUIMessageStream<DiscussionMessage>({
            originalMessages: discussion.messages,
            execute: ({ writer }) => execute(discussion, writer),
            onError: (error) => {
                console.error('[discussion-stream]', discussionUuid, error);
                return error instanceof Error ? error.message : String(error);
            },
            onEnd: ({ messages }) => {
                onDiscussionEnd({ discussion, messages });
                const endedAt = Date.now();
                console.log('[discussion-job] onEnd completed', {
                    discussionUuid,
                    endedAt: new Date(endedAt).toISOString(),
                    durationMs: endedAt - startedAt,
                });
            },
            generateId: v4,
        });
        for await (const chunk of stream) {
            publish(job, chunk);
        }
        console.log('[discussion-job] completed', {
            discussionUuid,
            durationMs: Date.now() - startedAt,
            chunkCount: job.chunks.length,
        });
    }
    catch (error) {
        console.error('[discussion-job]', discussionUuid, error);
    }
    finally {
        closeSubscribers(job);
        discussionJobs.delete(discussionUuid);
        console.log('[discussion-job] released', { discussionUuid });
    }
};
