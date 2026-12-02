import { v4 } from 'uuid';
import type { DiscussionRecord } from '@/agents/shared/ChatDiscussion';
import { resolveChatAgent } from '@/agents/shared/ChatAgent';
import { createAgent } from '../ai/createAgent.js';
import { createTools } from '../ai/createTools.js';
import { toSpeechHistory } from './speech.js';
import type { DiscussionWriter } from './types.js';

export const execute = async (
    discussion: DiscussionRecord,
    writer: DiscussionWriter,
): Promise<void> => {
    const initialRun = !discussion.messages.some(message => message.role === 'assistant');
    const tools = createTools();
    const configs = initialRun ? discussion.scene.agents : [resolveChatAgent(discussion.scene)];
    const agents = configs.map(config => createAgent({ config, discussion, tools }));
    console.log('[discussion] execution started', {
        discussionUuid: discussion.uuid,
        initialRun,
        agentCount: agents.length,
    });

    writer.write({
        type: 'start',
        messageId: v4(),
        messageMetadata: { createdAt: new Date().toISOString() },
    });

    const history = await toSpeechHistory(discussion.messages);
    for (const agent of agents) {
        await agent.speak({ history, writer });
    }
    writer.write({ type: 'finish' });
    console.log('[discussion] execution completed', { discussionUuid: discussion.uuid });
};
