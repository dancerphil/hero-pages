import { discussionJobs } from './discussionJob.js';
import type { DiscussionChunk } from './types.js';

export const subscribeDiscussion = (
    discussionUuid: string,
): ReadableStream<DiscussionChunk> | undefined => {
    const job = discussionJobs.get(discussionUuid);
    if (!job) return;

    let subscriber!: ReadableStreamDefaultController<DiscussionChunk>;
    return new ReadableStream<DiscussionChunk>({
        start(controller) {
            subscriber = controller;
            for (const chunk of job.chunks) controller.enqueue(chunk);
            job.subscribers.add(controller);
            console.log('[discussion-stream] subscriber attached', {
                discussionUuid,
                replayChunkCount: job.chunks.length,
                subscriberCount: job.subscribers.size,
            });
        },
        cancel() {
            job.subscribers.delete(subscriber);
            console.log('[discussion-stream] subscriber detached', {
                discussionUuid,
                subscriberCount: job.subscribers.size,
            });
        },
    });
};
